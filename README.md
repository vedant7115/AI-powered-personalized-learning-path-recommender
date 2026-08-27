# 🌟 KAKSHA (कक्षा) — AI-Powered Personalized Learning Path Recommender

> **"Every learner needs a different path."**  
> Built for the **HCL Tech Hackathon 2026** • Dynamic curriculum generation combining AI reasoning, deterministic graph algorithms, and vector retrieval.

---

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Groq](https://img.shields.io/badge/Groq-LPU_Inference-f55036?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com)
[![Supabase pgvector](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)

---

## 🎯 Overview

Most online learning bootcamps give every student the same static, linear curriculum. **KAKSHA** fundamentally changes this by:
1. **Understanding you**: Parsing natural language conversations into a structured profile of existing skills, knowledge gaps, timeline, and learning styles.
2. **Deterministic Gap Analysis**: Mapping free-text skills against an explicit prerequisite graph (taxonomy) and ordering milestones with a **topological sort** (so you never learn an advanced topic before its foundation).
3. **Semantic Resource Retrieval**: Searching a curated database of resources via vector embeddings (`sentence-transformers/all-MiniLM-L6-v2` + `pgvector`).
4. **Grounded AI Explanations**: Using LLM inference (Groq) with strict anti-hallucination verification to explain *why* each resource was chosen.
5. **Real-time Path Adaptation**: Allowing learners to mark milestones *"Too Easy"* or *"Just Right"*, dynamically restructuring the remaining path on the fly.
6. **Graceful Fallback Resilience**: 100% operational guarantee with automatic deterministic fallbacks if LLM inference or external services are ever unreachable.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Frontend["Frontend (Next.js 16 + React 19)"]
        UI["Landing Page / Dashboard / Chat"]
        HealthWidget["Live System & Inference Health Widget"]
    end

    subgraph Backend["FastAPI Orchestration Engine"]
        API["API Endpoints (/generate-path, /adapt, /health)"]
        
        subgraph Pipeline["6-Stage Stateless Pipeline"]
            P1["1. Profile Extraction (LLM + Heuristics)"]
            P2["2. Gap Analysis (Topological Sort Graph)"]
            P3["3. Vector Retrieval (Cosine Similarity)"]
            P4["4. Sequencing (Chronological Graph Building)"]
            P5["5. Grounded Explanations (LLM + Anti-Hallucination)"]
            P6["6. Adaptive Recalibration (Real-Time Feedback Loop)"]
        end
    end

    subgraph External["Storage & AI Engines"]
        Groq["Groq Cloud API (LPU Inference)"]
        Supabase["Supabase DB (pgvector + Embeddings)"]
        Taxonomy["Taxonomy Graph (tracks.json)"]
    end

    UI -->|User Input| API
    HealthWidget -.->|Ping /health| API
    API --> Pipeline
    P1 <--> Groq
    P2 <--> Taxonomy
    P3 <--> Supabase
    P5 <--> Groq
    P6 --> Pipeline
```

---

## ⚡ Technical Highlights & Differentiators

| Feature | How KAKSHA Implements It | Why It Matters |
| :--- | :--- | :--- |
| **Deterministic Sequencing** | Prerequisite DAG solved via Depth-First Search topological sort in Python. | **No LLM hallucination in ordering.** Advanced topics are mathematically guaranteed to follow prerequisites. |
| **Anti-Hallucination Guardrails** | Multi-pass regex & entity verification against actual database titles and taxonomy nodes. | Ensures generated rationales only reference existing, verifiable resources. |
| **Stateful Adaptation without DB Bloat** | Fully stateless REST architecture. The client maintains context state and passes it to `/adapt`. | Highly scalable, instant zero-latency feedback loops. |
| **Resilience & Fallbacks** | 2-attempt retries + deterministic regex/template fallbacks across all pipeline modules. | The system **never crashes** if an external API key or network fails. |
| **Live Health Monitoring** | `/health` endpoint actively tests live inference and API connectivity. | Real-time status badge right on the UI landing page. |

---

## 📂 Repository Structure

```
├── app/
│   ├── main.py               # FastAPI application & route declarations
│   ├── models.py             # Pydantic schemas (Profile, GapReport, LearningPath, etc.)
│   ├── orchestrator.py       # End-to-end multi-stage pipeline coordinator
│   ├── llm.py                # Resilient Groq LLM wrapper with retry logic
│   ├── embeddings.py         # Local SentenceTransformer embeddings generator
│   └── pipeline/
│       ├── profile.py        # Stage 1: Free-text profile extraction
│       ├── gap_analysis.py   # Stage 2: Taxonomy mapping & Topological DAG sorting
│       ├── retrieve.py       # Stage 3: pgvector / local cosine similarity retrieval
│       ├── sequence.py       # Stage 4: Chronological timeline & dependency builder
│       ├── explain.py        # Stage 5: Grounded personalized rationale generation
│       └── adapt.py          # Stage 6: Interactive path adjustment on feedback
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx      # Multi-view coordinator (Landing -> Track -> Chat -> Dashboard)
│   │   │   ├── layout.tsx    # Root layout & Google typography
│   │   │   └── globals.css   # Tailored HSL theme & Tailwind CSS v4 directives
│   │   ├── components/
│   │   │   ├── LandingPage.tsx   # Comprehensive showcase, architecture, stats & health
│   │   │   ├── TrackPicker.tsx   # Curated track selector
│   │   │   ├── ChatPanel.tsx     # Natural language input with prompt guidance
│   │   │   ├── Dashboard.tsx     # Interactive learning path timeline & adapt trigger
│   │   │   ├── MilestoneCard.tsx # Milestone cards with rationale & feedback buttons
│   │   │   └── SkillProgress.tsx # Skill mastery status & taxonomy progress
│   │   └── context/
│   │       └── LearningContext.tsx # Centralized client-side state management
├── seed/
│   ├── tracks.json           # Canonical skill nodes and prerequisite graphs
│   ├── resources.json        # Curated catalog of courses, videos, and articles
│   └── seed_db.py            # Automated pgvector embedding ingestion script
├── requirements.txt          # Python dependencies
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python 3.10+**
- **Node.js 18+** & `npm`
- A free **[Groq Cloud API Key](https://console.groq.com/)**
- A free **[Supabase](https://supabase.com/)** account *(optional: local fallback data included)*

---

### 2. Backend Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vedant7115/AI-powered-personalized-learning-path-recommender.git
   cd AI-powered-personalized-learning-path-recommender
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure Environment Variables:**
   Create an `app/.env` file:
   ```env
   GROQ_API_KEY=gsk_your_groq_api_key_here
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your_supabase_service_role_key
   ```

4. **(Optional) Setup Supabase `pgvector` & Seed:**
   Execute this in your Supabase SQL Editor:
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

   Run the database seed script:
   ```bash
   python seed/seed_db.py
   ```

5. **Start the FastAPI server:**
   ```bash
   uvicorn app.main:app --port 8000 --reload
   ```
   *API Swagger Docs available at: `http://localhost:8000/docs`*

---

### 3. Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Next.js development server:**
   ```bash
   npm run dev
   ```
   *Web application running at: `http://localhost:3000`*

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Live health probe testing API & Groq LLM connectivity |
| `POST` | `/profile` | Extracts structured JSON profile from conversational text |
| `POST` | `/gap-analysis` | Topological sort over target track taxonomy DAG |
| `POST` | `/recommend` | Semantic resource retrieval via `pgvector` |
| `POST` | `/path` | Chronological sequencing into week-by-week milestones |
| `POST` | `/explain` | Grounded AI justification for recommended curriculum |
| `POST` | `/generate-path` | **Full One-Shot Flow**: Pipeline Stages 1 through 5 |
| `POST` | `/adapt` | **Feedback Loop**: Recalibrates remaining milestones based on user progress |

---

## 👥 Hackathon Team

Developed with ❤️ for the **HCL Tech Hackathon 2026**.
