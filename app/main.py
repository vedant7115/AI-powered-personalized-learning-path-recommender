import os
from dotenv import load_dotenv

# Explicitly point to app/.env since uvicorn is run from the root directory
env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(env_path)

from fastapi import FastAPI
from pydantic import BaseModel
from typing import List

from app.models import Profile, GapReport, Candidate, LearningPath, Explanations, UpdatedPath, FeedbackRequest
from app.orchestrator import mod_profile, mod_gap, mod_retrieve, mod_sequence, mod_explain, mod_adapt, generate_full_path

from app.llm import get_llm_client, DEFAULT_MODEL

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Learning Path Recommender API")

allowed_origins = os.environ.get("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"]
)

class ConversationInput(BaseModel):
    conversation_text: str
    target_track: str = "backend_developer"

class GapAnalysisInput(BaseModel):
    profile: Profile
    target_track: str

class PathInput(BaseModel):
    candidates: List[Candidate]
    gap_report: GapReport

class ExplainInput(BaseModel):
    path: LearningPath
    profile: Profile
    gap_report: GapReport

@app.get("/")
def root():
    """Root ping endpoint."""
    return {"status": "ok", "message": "KAKSHA Learning Path Recommender API"}

@app.get("/health")
def health_check():
    """Endpoint to verify system and inference engine health."""
    status = {"status": "ok", "api": "online", "llm_engine": "offline", "model": DEFAULT_MODEL}
    try:
        # Quick ping to Groq to verify the API key is active
        client = get_llm_client()
        client.models.list()
        status["llm_engine"] = "online"
    except Exception as e:
        status["error"] = str(e)
    return status

@app.post("/profile", response_model=Profile)
def extract_profile_endpoint(data: ConversationInput):
    return mod_profile.extract_profile(data.conversation_text)

@app.post("/gap-analysis", response_model=GapReport)
def gap_analysis_endpoint(data: GapAnalysisInput):
    return mod_gap.analyze_gap(data.profile, data.target_track)

@app.post("/recommend", response_model=List[Candidate])
def recommend_endpoint(gap_report: GapReport):
    return mod_retrieve.retrieve_resources(gap_report)

@app.post("/path", response_model=LearningPath)
def path_endpoint(data: PathInput):
    return mod_sequence.build_path(data.candidates, data.gap_report)

@app.post("/explain", response_model=Explanations)
def explain_endpoint(data: ExplainInput):
    return mod_explain.explain_path(data.path, data.profile, data.gap_report)

@app.post("/generate-path", response_model=UpdatedPath)
def generate_path_endpoint(data: ConversationInput):
    return generate_full_path(data.conversation_text, data.target_track)

@app.post("/adapt", response_model=UpdatedPath)
def adapt_endpoint(req: FeedbackRequest):
    return mod_adapt.adapt_path(req.feedback, req.current_path, req.profile, req.gap_report)
