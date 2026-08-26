# AI-Powered Learning Path Recommender (Backend)

This is the FastAPI backend for the AI-Powered Learning Path Recommender. It uses Supabase (pgvector) for resource retrieval and Groq (LLama-3.3-70b-versatile) for profiling and explanations.

## Quick Start (Run Locally in Under 5 Minutes)

### 1. Prerequisites
- Python 3.10+
- A [Supabase](https://supabase.com) project
- A [Groq API Key](https://console.groq.com/keys)

### 2. Installation
```bash
# Clone the repository and navigate to the root directory
# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Variables
Copy the example environment file and fill in your keys:
```bash
cp .env.example .env
```
Ensure `GROQ_API_KEY`, `SUPABASE_URL`, and `SUPABASE_KEY` are populated.

### 4. Setup Supabase (pgvector)
In your Supabase dashboard, go to the **SQL Editor** and run this exact SQL to enable `pgvector` and create the `resources` table:
```sql
CREATE EXTENSION IF NOT EXISTS vector;

DROP TABLE IF EXISTS resources;

CREATE TABLE resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id text UNIQUE NOT NULL,
  title text NOT NULL,
  skill_node text NOT NULL,
  difficulty text NOT NULL,
  url text NOT NULL,
  track text NOT NULL,
  embedding vector(384)
);

CREATE OR REPLACE FUNCTION match_resources (
  query_embedding vector(384),
  match_skill_node text,
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  resource_id text,
  title text,
  skill_node text,
  difficulty text,
  url text,
  track text,
  similarity float
)
LANGUAGE sql STABLE
AS $$
  SELECT
    resources.resource_id,
    resources.title,
    resources.skill_node,
    resources.difficulty,
    resources.url,
    resources.track,
    1 - (resources.embedding <=> query_embedding) AS similarity
  FROM resources
  WHERE resources.skill_node = match_skill_node
    AND 1 - (resources.embedding <=> query_embedding) > match_threshold
  ORDER BY resources.embedding <=> query_embedding
  LIMIT match_count;
$$;
```

### 5. Seed the Database
Run the seed script to automatically embed and insert the 50 learning resources:
```bash
python seed/seed_db.py
```
*(Note: The first run may take a few seconds as it downloads the 80MB `all-MiniLM-L6-v2` embedding model).*

### 6. Start the Server
```bash
uvicorn app.main:app --reload
```
The server is now running at `http://127.0.0.1:8000`. You can view the interactive Swagger docs at `http://127.0.0.1:8000/docs`.

---

## API Endpoints & `curl` Examples

### 1. `POST /profile`
Extracts a profile from a natural language string.
```bash
curl -X POST "http://127.0.0.1:8000/profile" \
     -H "Content-Type: application/json" \
     -d '{"conversation_text": "I want to be a backend developer. I know some python but not APIs.", "target_track": "backend_developer"}'
```

### 2. `POST /gap-analysis`
Analyzes the gap using deterministic topological sorting.
```bash
curl -X POST "http://127.0.0.1:8000/gap-analysis" \
     -H "Content-Type: application/json" \
     -d '{
  "profile": {
    "goal": "become a backend dev",
    "current_skills": ["python"],
    "explicit_gaps": [],
    "timeframe_weeks": 12,
    "experience_level": "Beginner",
    "prior_courses": []
  },
  "target_track": "backend_developer"
}'
```

### 3. `POST /recommend`
Retrieves vector-matched resources.
```bash
curl -X POST "http://127.0.0.1:8000/recommend" \
     -H "Content-Type: application/json" \
     -d '{
  "target_track": "backend_developer",
  "have": ["python_basics"],
  "missing": ["rest_apis", "databases"],
  "priority_order": ["rest_apis", "databases"]
}'
```

### 4. `POST /path`
Sequences candidates into a chronological learning path.
```bash
curl -X POST "http://127.0.0.1:8000/path" \
     -H "Content-Type: application/json" \
     -d '{
  "candidates": [
    {
      "resource_id": "be_4",
      "title": "FastAPI Tutorial - Build APIs with Python",
      "skill_node": "rest_apis",
      "difficulty": "Intermediate",
      "url": "https://fastapi.tiangolo.com/tutorial/",
      "score": 0.95
    }
  ],
  "gap_report": {
    "target_track": "backend_developer",
    "have": ["python_basics"],
    "missing": ["rest_apis"],
    "priority_order": ["rest_apis"]
  }
}'
```

### 5. `POST /explain`
Generates LLM rationales for the path.
```bash
curl -X POST "http://127.0.0.1:8000/explain" \
     -H "Content-Type: application/json" \
     -d '{
  "path": {
    "milestones": [
      {
        "milestone_id": "milestone_rest_apis",
        "resource": {
          "resource_id": "be_4",
          "title": "FastAPI Tutorial",
          "skill_node": "rest_apis",
          "difficulty": "Intermediate",
          "url": "https://fastapi.tiangolo.com",
          "score": 0.95
        },
        "week_range": "Week 1",
        "depends_on": []
      }
    ]
  },
  "profile": {
    "goal": "Build cool APIs",
    "current_skills": ["python"],
    "explicit_gaps": [],
    "timeframe_weeks": 12,
    "experience_level": "Beginner",
    "prior_courses": []
  },
  "gap_report": {
    "target_track": "backend_developer",
    "have": ["python_basics"],
    "missing": ["rest_apis"],
    "priority_order": ["rest_apis"]
  }
}'
```

### 6. `POST /generate-path`
Runs stages 1 through 5 in one shot. Use this for the primary frontend flow!
```bash
curl -X POST "http://127.0.0.1:8000/generate-path" \
     -H "Content-Type: application/json" \
     -d '{
  "conversation_text": "I am a total beginner, I want to learn backend development and get a job in 6 months.",
  "target_track": "backend_developer"
}'
```

### 7. `POST /adapt`
Adjusts the path based on user feedback.
```bash
curl -X POST "http://127.0.0.1:8000/adapt" \
     -H "Content-Type: application/json" \
     -d '{
  "feedback": "I already know basic python.",
  "current_path": {
    "milestones": []
  },
  "profile": {
    "goal": "Build cool APIs",
    "current_skills": [],
    "explicit_gaps": [],
    "timeframe_weeks": 12,
    "experience_level": "Beginner",
    "prior_courses": []
  },
  "gap_report": {
    "target_track": "backend_developer",
    "have": [],
    "missing": ["python_basics", "rest_apis"],
    "priority_order": ["python_basics", "rest_apis"]
  }
}'
```
