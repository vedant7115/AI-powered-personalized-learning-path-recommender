import json
import re
from pathlib import Path
from app.models import Profile, GapReport
from app.llm import call_llm, LLMError

TRACKS_PATH = Path(__file__).resolve().parent.parent.parent / "seed" / "tracks.json"


def _load_taxonomy(target_track: str) -> dict:
    with open(TRACKS_PATH) as f:
        all_tracks = json.load(f)
    if target_track not in all_tracks:
        raise ValueError(f"Unknown track: {target_track}")
    return all_tracks[target_track]


def _map_skills_to_nodes_llm(skill_phrases: list[str], nodes: list[str]) -> list[str]:
    """LLM call scoped ONLY to mapping free-text phrases to canonical node IDs.
    This is the ONLY place the LLM touches gap analysis — it never orders anything."""
    if not skill_phrases:
        return []
    system_prompt = f"""
    You will be given free-text skill phrases a user mentioned, and a fixed
    list of canonical skill node IDs. Map each phrase to the closest
    matching node ID, if a reasonable match exists. Do NOT invent node IDs
    that are not in the provided list. If a phrase doesn't match anything,
    omit it.

    Canonical node IDs: {json.dumps(nodes)}

    Return ONLY JSON: {{"matched_nodes": ["node_id", ...]}}
    """
    content = call_llm(
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": json.dumps(skill_phrases)},
        ],
        response_format={"type": "json_object"},
        temperature=0.0,
    )
    data = json.loads(content)
    matched = data.get("matched_nodes", [])
    return [n for n in matched if n in nodes]  # discard anything hallucinated


def _map_skills_to_nodes_fallback(skill_phrases: list[str], nodes: list[str]) -> list[str]:
    """Deterministic fallback: substring match, no LLM."""
    matched = []
    for phrase in skill_phrases:
        phrase_norm = re.sub(r"[_\-]", " ", phrase.lower()).strip()
        for node in nodes:
            node_norm = node.replace("_", " ")
            if phrase_norm in node_norm or node_norm in phrase_norm:
                if node not in matched:
                    matched.append(node)
    return matched


def _topological_sort(missing: list[str], prerequisites: dict) -> list[str]:
    """Order `missing` so every node appears after its prerequisites that
    are also in `missing`. Pure graph logic — NEVER calls the LLM.
    Same input always produces the same output."""
    missing_set = set(missing)
    visited = set()
    order = []

    def visit(node, stack):
        if node in visited or node in stack:
            return
        stack.add(node)
        for prereq in prerequisites.get(node, []):
            if prereq in missing_set:
                visit(prereq, stack)
        stack.discard(node)
        visited.add(node)
        order.append(node)

    for node in missing:
        visit(node, set())

    return order


def analyze_gap(profile: Profile, target_track: str) -> GapReport:
    taxonomy = _load_taxonomy(target_track)
    nodes = taxonomy["nodes"]
    prerequisites = taxonomy.get("prerequisites", {})

    skill_phrases = list(profile.current_skills) + list(profile.prior_courses)

    generated_via = "llm"
    try:
        have = _map_skills_to_nodes_llm(skill_phrases, nodes)
    except (LLMError, json.JSONDecodeError, Exception) as e:
        print(f"Fallback triggered in analyze_gap (skill mapping) due to: {e}")
        have = _map_skills_to_nodes_fallback(skill_phrases, nodes)
        generated_via = "fallback"

    have = list(dict.fromkeys(have))  # dedupe, preserve order
    missing = [n for n in nodes if n not in have]

    # Deterministic, always — this line NEVER touches the LLM
    priority_order = _topological_sort(missing, prerequisites)

    return GapReport(
        target_track=target_track,
        have=have,
        missing=missing,
        priority_order=priority_order,
        metadata={"generated_via": generated_via},
    )