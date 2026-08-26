from app.models import Candidate, GapReport, LearningPath, LearningPathMilestone

def build_path(candidates: list[Candidate], gap_report: GapReport) -> LearningPath:
    """Sequences candidates into a structured learning path."""
    # Organize candidates by skill node
    node_to_candidates = {}
    for c in candidates:
        if c.skill_node not in node_to_candidates:
            node_to_candidates[c.skill_node] = []
        node_to_candidates[c.skill_node].append(c)
        
    # Sort candidates by score (highest first)
    for node in node_to_candidates:
        node_to_candidates[node].sort(key=lambda x: x.score, reverse=True)
        
    milestones = []
    # priority_order is already topologically sorted, so a linear sequence works perfectly
    for i, node in enumerate(gap_report.priority_order):
        if node not in node_to_candidates or not node_to_candidates[node]:
            continue
            
        best_candidate = node_to_candidates[node][0]
        
        # Simple linear dependency chain
        depends_on = []
        if i > 0:
            depends_on.append(f"milestone_{gap_report.priority_order[i-1]}")
            
        milestone = LearningPathMilestone(
            milestone_id=f"milestone_{node}",
            resource=best_candidate,
            week_range=f"Week {i+1}",
            depends_on=depends_on
        )
        milestones.append(milestone)
        
    return LearningPath(milestones=milestones)
