from pydantic import BaseModel, Field
from typing import List, Optional

class Profile(BaseModel):
    current_skills: List[str] = Field(default_factory=list)
    explicit_gaps: List[str] = Field(default_factory=list)
    prior_courses: List[str] = Field(default_factory=list)
    goal: str = ""
    learning_style: str = "visual"
    preferred_format: str = "video"
    availability: str = "medium"
    metadata: dict = Field(default_factory=lambda: {"generated_via": "llm"})

class GapReport(BaseModel):
    target_track: str
    have: List[str] = Field(default_factory=list)
    missing: List[str] = Field(default_factory=list)
    priority_order: List[str] = Field(default_factory=list)
    metadata: dict = Field(default_factory=lambda: {"generated_via": "llm"})

class Candidate(BaseModel):
    resource_id: str
    title: str
    skill_node: str
    difficulty: str
    url: str
    score: float

class LearningPathMilestone(BaseModel):
    milestone_id: str
    resource: Candidate
    week_range: str
    depends_on: List[str] = Field(default_factory=list)

class LearningPath(BaseModel):
    milestones: List[LearningPathMilestone] = Field(default_factory=list)

class Explanation(BaseModel):
    milestone_id: str
    reason_text: str

class Explanations(BaseModel):
    explanations: List[Explanation] = Field(default_factory=list)
    metadata: dict = Field(default_factory=lambda: {"generated_via": "llm"})

class UpdatedPath(BaseModel):
    new_profile: Profile
    new_gap_report: GapReport
    new_path: LearningPath
    new_explanations: Explanations

from typing import List, Optional, Dict, Any

class FeedbackRequest(BaseModel):
    feedback: Dict[str, Any]
    current_path: LearningPath
    profile: Profile
    gap_report: GapReport
