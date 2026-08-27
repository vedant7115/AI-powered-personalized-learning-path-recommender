import json
import importlib
from app.models import Profile, GapReport, LearningPath, UpdatedPath
from app.llm import call_llm

from app.pipeline import gap_analysis as gap_analysis_module
from app.pipeline import retrieve as retrieve_module
from app.pipeline import sequence as sequence_module
from app.pipeline import explain as explain_module

def adapt_path(feedback: dict, current_path: LearningPath, profile: Profile, gap_report: GapReport) -> UpdatedPath:
    """Modifies the profile/gaps based on feedback and regenerates the path."""
    
    system_prompt = """
    You are an AI adjusting a user's learning profile based on their feedback to a proposed learning path.
    Update their `current_skills` or `explicit_gaps` based on their feedback.
    For example, if they say "I already know SQL", add it to `current_skills`. 
    If they say "I want to focus on data viz", add it to `explicit_gaps`.
    Return ONLY a JSON object matching this schema:
    {
      "current_skills": ["string"],
      "explicit_gaps": ["string"]
    }
    """
    
    # If it's a dict like {"milestone_id": "...", "status": "..."}, format it as a sentence.
    feedback_str = json.dumps(feedback)
    if "milestone_id" in feedback and "status" in feedback:
        feedback_str = f"User marked milestone '{feedback['milestone_id']}' as '{feedback['status']}'."

    context = {
        "feedback": feedback_str,
        "current_skills": profile.current_skills,
        "explicit_gaps": profile.explicit_gaps
    }
    
    try:
        content = call_llm(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": json.dumps(context)}
            ],
            response_format={"type": "json_object"},
            temperature=0.0
        )
        
        data = json.loads(content)
        profile.current_skills = data.get("current_skills", profile.current_skills)
        profile.explicit_gaps = data.get("explicit_gaps", profile.explicit_gaps)
    except Exception as e:
        print(f"Error adapting profile: {e}")
        
    # Re-run pipeline from gap analysis (Stage 2)
    # We need the target track from the existing gap report
    new_gap_report = gap_analysis_module.analyze_gap(profile, gap_report.target_track)
    candidates = retrieve_module.retrieve_resources(new_gap_report)
    new_path = sequence_module.build_path(candidates, new_gap_report)
    new_explanations = explain_module.explain_path(new_path, profile, new_gap_report)
    
    return UpdatedPath(
        new_profile=profile,
        new_gap_report=new_gap_report,
        new_path=new_path,
        new_explanations=new_explanations
    )
