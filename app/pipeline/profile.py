import json
import re
from app.models import Profile
from app.llm import call_llm, LLMError

def extract_profile(conversation_text: str) -> Profile:
    system_prompt = """
    Extract the user's learning profile from the conversation text.
    Return ONLY a JSON object matching this schema exactly:
    {
      "current_skills": ["skill1", "skill2"],
      "explicit_gaps": ["gap1", "gap2"],
      "learning_style": "visual/auditory/reading/kinesthetic",
      "preferred_format": "video/article/interactive",
      "availability": "low/medium/high"
    }
    """
    
    try:
        content = call_llm(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": conversation_text}
            ],
            response_format={"type": "json_object"},
            temperature=0.0
        )
        data = json.loads(content)
        profile = Profile(**data)
        profile.metadata["generated_via"] = "llm"
        return profile
    except (LLMError, json.JSONDecodeError, Exception) as e:
        print(f"Fallback triggered in extract_profile due to: {e}")
        # Deterministic fallback based on keyword/regex
        current_skills = []
        explicit_gaps = []
        
        lower_text = conversation_text.lower()
        
        # Simple heuristics
        if re.search(r'know\s+(python|sql|java|c\+\+|javascript)', lower_text):
            match = re.search(r'know\s+(python|sql|java|c\+\+|javascript)', lower_text)
            current_skills.append(match.group(1))
            
        if re.search(r'(want to learn|need to learn|gap in)\s+(machine learning|react|backend|frontend)', lower_text):
            match = re.search(r'(want to learn|need to learn|gap in)\s+(machine learning|react|backend|frontend)', lower_text)
            explicit_gaps.append(match.group(2))
            
        profile = Profile(
            current_skills=current_skills,
            explicit_gaps=explicit_gaps,
            metadata={"generated_via": "fallback"}
        )
        return profile
