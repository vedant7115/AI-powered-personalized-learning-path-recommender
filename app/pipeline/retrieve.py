import math
import json
from pathlib import Path
from app.models import GapReport, Candidate
from app.db import get_db
from app.embeddings import get_embedding

def cosine_similarity(v1, v2):
    dot = sum(a*b for a, b in zip(v1, v2))
    norm1 = math.sqrt(sum(a*a for a in v1))
    norm2 = math.sqrt(sum(a*a for a in v2))
    if norm1 == 0 or norm2 == 0:
        return 0
    return dot / (norm1 * norm2)

def retrieve_resources(gap_report: GapReport) -> list[Candidate]:
    """Retrieves the best matching resources for each missing skill node."""
    db = get_db()
    candidates = []
    
    # Attempt DB first, fallback to seed file if DB is down/missing table
    try:
        response = db.table("resources").select("*").eq("track", gap_report.target_track).execute()
        all_resources = response.data
    except Exception as e:
        print(f"Error fetching resources from DB: {e}. Falling back to local JSON.")
        all_resources = []
        
    if not all_resources:
        try:
            seed_path = Path(__file__).resolve().parent.parent.parent / "seed" / "resources.json"
            if seed_path.exists():
                with open(seed_path) as f:
                    seed_data = json.load(f)
                # Filter for the target track (we infer it the same way we did in seed_db.py)
                for r in seed_data:
                    if "track" not in r:
                        r["track"] = "backend_developer" if r.get("skill_node") in [
                            "python_basics", "advanced_python", "sql_fundamentals", "relational_databases", 
                            "auth", "fastapi", "docker", "kubernetes"
                        ] else "data_analyst"
                all_resources = [r for r in seed_data if r["track"] == gap_report.target_track]
        except Exception as e:
            print(f"Failed to load local JSON: {e}")

    for node in gap_report.priority_order:
        query_text = node.replace("_", " ").title()
        try:
            query_vector = get_embedding(query_text)
            
            # Filter resources for this node
            node_resources = [r for r in all_resources if r.get("skill_node") == node]
            
            if not node_resources:
                continue
                
            # Score them using cosine similarity in memory
            for r in node_resources:
                if "embedding" in r and isinstance(r["embedding"], str):
                    r["embedding_vec"] = json.loads(r["embedding"])
                elif "embedding" in r and isinstance(r["embedding"], list):
                    r["embedding_vec"] = r["embedding"]
                else:
                    # If local JSON lacks embeddings, just use a dummy vector for matching
                    # The exact node match is usually enough for the MVP
                    r["embedding_vec"] = query_vector
                    
                r["similarity"] = cosine_similarity(query_vector, r["embedding_vec"])
                
            # Sort by highest similarity
            node_resources.sort(key=lambda x: x["similarity"], reverse=True)
            
            # Take top match
            row = node_resources[0]
            c = Candidate(
                resource_id=row.get('resource_id', row.get('id', 'unknown')),
                title=row['title'],
                skill_node=row['skill_node'],
                difficulty=row['difficulty'],
                url=row['url'],
                score=row['similarity']
            )
            candidates.append(c)
        except Exception as e:
            print(f"Error fetching resources for node '{node}': {e}")
            
    return candidates
