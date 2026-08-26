import os
import json
from pathlib import Path
from dotenv import load_dotenv
from supabase import create_client

from app.embeddings import get_embedding

# SQL for table creation + pgvector extension enabling:
"""
-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Create the resources table
create table resources (
  resource_id text primary key,
  title text not null,
  skill_node text not null,
  track text not null,
  difficulty text not null,
  url text not null,
  embedding vector(384)
);

-- Create a function to match resources
create or replace function match_resources (
  query_embedding vector(384),
  match_skill_node text,
  match_track text,
  match_count int default 3
) returns table (
  resource_id text,
  title text,
  skill_node text,
  track text,
  difficulty text,
  url text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    resources.resource_id,
    resources.title,
    resources.skill_node,
    resources.track,
    resources.difficulty,
    resources.url,
    1 - (resources.embedding <=> query_embedding) as similarity
  from resources
  where resources.skill_node = match_skill_node
    and resources.track = match_track
  order by resources.embedding <=> query_embedding
  limit match_count;
end;
$$;
"""

def seed_database():
    load_dotenv("app/.env")
    SUPABASE_URL = os.environ.get("SUPABASE_URL")
    SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("Missing Supabase credentials in .env")
        return

    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    seed_file = Path("seed/resources.json")
    if not seed_file.exists():
        print(f"Seed file not found at {seed_file}")
        return
        
    with open(seed_file, "r") as f:
        resources = json.load(f)
        
    print(f"Loaded {len(resources)} resources. Generating embeddings and upserting...")
    
    # Batch upsert
    batch = []
    for r in resources:
        # Determine track based on skill node for simplicity, or we can just infer it if it's missing
        track = "backend_developer" if r["skill_node"] in [
            "python_basics", "advanced_python", "sql_fundamentals", "relational_databases", 
            "auth", "fastapi", "docker", "kubernetes"
        ] else "data_analyst"
        if r["skill_node"] in ["pandas", "data_visualization", "machine_learning"]:
            track = "data_analyst"
            
        r["track"] = track
        
        # The table uses 'id' instead of 'resource_id'
        r["id"] = r.pop("resource_id")
        
        # Generate embedding
        # We'll embed the title and skill_node together for a richer vector
        text_to_embed = f"{r['title']} - covers {r['skill_node'].replace('_', ' ')}"
        r["embedding"] = get_embedding(text_to_embed)
        
        batch.append(r)
        
    # Send to Supabase
    try:
        response = supabase.table("resources").upsert(batch).execute()
        print("Upsert complete. Row count:", len(response.data))
        
        # Confirm rows exist
        count_res = supabase.table("resources").select("count", count="exact").limit(1).execute()
        print("Total rows in database:", count_res.count)
        
        # Sample query
        sample = supabase.table("resources").select("title, skill_node, track").limit(2).execute()
        print("Sample rows:", json.dumps(sample.data, indent=2))
        
    except Exception as e:
        print("Failed to upsert to Supabase:", e)

if __name__ == "__main__":
    seed_database()
