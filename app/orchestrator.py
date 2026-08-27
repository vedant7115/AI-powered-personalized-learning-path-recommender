import importlib
from app.models import Profile, GapReport, Candidate, LearningPath, Explanations, UpdatedPath

from app.pipeline import profile as mod_profile
from app.pipeline import gap_analysis as mod_gap
from app.pipeline import retrieve as mod_retrieve
from app.pipeline import sequence as mod_sequence
from app.pipeline import explain as mod_explain
from app.pipeline import adapt as mod_adapt

def generate_full_path(conversation_text: str, target_track: str) -> UpdatedPath:
    """Runs the entire pipeline end-to-end."""
    profile = mod_profile.extract_profile(conversation_text)
    gap_report = mod_gap.analyze_gap(profile, target_track)
    candidates = mod_retrieve.retrieve_resources(gap_report)
    path = mod_sequence.build_path(candidates, gap_report)
    explanations = mod_explain.explain_path(path, profile, gap_report)
    
    return UpdatedPath(
        new_profile=profile,
        new_gap_report=gap_report,
        new_path=path,
        new_explanations=explanations
    )
