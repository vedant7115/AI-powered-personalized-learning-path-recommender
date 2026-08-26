import json
import re
from app.models import LearningPath, Profile, GapReport, Explanations, Explanation
from app.llm import call_llm, LLMError

# Common words that look "capitalized-proper-noun-ish" but aren't hallucinated
# entities — sentence-starters, pronouns, etc. Keeps the heuristic from
# rejecting perfectly normal sentences.
_COMMON_LEADIN_WORDS = {
    "this", "you", "your", "because", "since", "it", "the", "these", "that",
    "as", "given", "based", "after", "before", "once", "having",
}


def _extract_candidate_entities(text: str) -> list[str]:
    """Pull out capitalized single/multi-word sequences — the pattern a
    hallucinated course or tool name almost always takes (e.g. 'Advanced
    Kubernetes Orchestration')."""
    matches = re.findall(r"\b[A-Z][a-zA-Z0-9\+\#\.]*(?:\s+[A-Z][a-zA-Z0-9\+\#\.]*)*\b", text)
    out = []
    for m in matches:
        first_word = m.split()[0].lower()
        if first_word in _COMMON_LEADIN_WORDS:
            continue
        if len(m) < 3:
            continue
        out.append(m)
    return out


def _validate_explanation(explanation_text: str, milestone, path: LearningPath, gap_report: GapReport, profile: Profile) -> bool:
    """
    An explanation is valid only if:
      1. It mentions ITS OWN milestone's resource title (not just any valid title)
      2. Every capitalized entity it mentions matches something real —
         a resource title in the path, a skill node, or the user's stated goal/track
    """
    text_lower = explanation_text.lower()

    own_title = milestone.resource.title.lower()
    if own_title not in text_lower:
        return False

    valid_titles = {m.resource.title.lower() for m in path.milestones}
    valid_nodes = {n.lower().replace("_", " ") for n in gap_report.priority_order} | \
                  {n.lower().replace("_", " ") for n in gap_report.have}
    valid_extra = {profile.goal.lower(), gap_report.target_track.lower().replace("_", " ")}
    allowed = valid_titles | valid_nodes | valid_extra

    for entity in _extract_candidate_entities(explanation_text):
        entity_lower = entity.lower()
        if not any(entity_lower in allowed_term or allowed_term in entity_lower for allowed_term in allowed):
            print(f"Validation rejected — unrecognized entity: '{entity}'")
            return False

    return True


def explain_path(path: LearningPath, profile: Profile, gap_report: GapReport) -> Explanations:
    """Generates personalized rationales for why each resource was chosen,
    with strict per-milestone validation against actual data."""
    system_prompt = """
    You are an AI learning coach. The user has a specific goal, and we have
    generated a Learning Path for them. For each milestone, write a short
    (1-2 sentence) personalized explanation of WHY this resource was
    recommended, based on their goal, current skills, and the prerequisites
    of their target track.
    IMPORTANT: You MUST reference each milestone's resource by its exact
    title. You MUST NOT invent or mention any course, tool, or skill name
    that is not explicitly provided in the context below.
    Return ONLY JSON matching this schema:
    {
      "explanations": [
        {"milestone_id": "string", "reason_text": "string"}
      ]
    }
    """
    strict_system_prompt = system_prompt + (
        "\nSTRICT REMINDER: A prior attempt mentioned something not in the "
        "provided data. Use ONLY the exact resource titles and skill node "
        "names given in the context — nothing else."
    )

    context = {
        "user_profile": profile.model_dump(),
        "gap_report": gap_report.model_dump(),
        "learning_path": path.model_dump(),
    }

    milestones_by_id = {m.milestone_id: m for m in path.milestones}

    for attempt, prompt in enumerate([system_prompt, strict_system_prompt]):
        try:
            content = call_llm(
                messages=[
                    {"role": "system", "content": prompt},
                    {"role": "user", "content": json.dumps(context)},
                ],
                response_format={"type": "json_object"},
                temperature=0.3 if attempt == 0 else 0.1,
            )
            data = json.loads(content)
            explanations = Explanations(
                explanations=[Explanation(**e) for e in data.get("explanations", [])],
                metadata={"generated_via": "llm"},
            )

            all_valid = len(explanations.explanations) == len(path.milestones)
            if all_valid:
                for exp in explanations.explanations:
                    milestone = milestones_by_id.get(exp.milestone_id)
                    if milestone is None or not _validate_explanation(exp.reason_text, milestone, path, gap_report, profile):
                        all_valid = False
                        break

            if all_valid:
                return explanations

            print(f"Validation failed on attempt {attempt + 1}")

        except (LLMError, json.JSONDecodeError, Exception) as e:
            print(f"LLM or validation error in explain_path on attempt {attempt + 1}: {e}")

    # Deterministic fallback — guaranteed grounded, no LLM involved
    print("Using deterministic fallback for explain_path")
    fallback_exps = []
    for m in path.milestones:
        deps = ", ".join(m.depends_on) if m.depends_on else "your current foundation"
        reason = (
            f"'{m.resource.title}' was chosen for {m.milestone_id} because it "
            f"directly addresses your gap in {m.resource.skill_node}, and "
            f"follows {deps} in the recommended sequence."
        )
        fallback_exps.append(Explanation(milestone_id=m.milestone_id, reason_text=reason))

    return Explanations(explanations=fallback_exps, metadata={"generated_via": "fallback"})