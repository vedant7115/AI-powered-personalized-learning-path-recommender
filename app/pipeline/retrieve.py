from app.models import GapReport, Candidate
from app.db import get_db
from app.embeddings import get_embedding

def retrieve_resources(gap_report: GapReport) -> list[Candidate]:
    """Retrieves the best matching resources for each missing skill node."""
    db = get_db()
    candidates = []
    
    for node in gap_report.priority_order:
        # Generate an embedding for this specific skill node.
        query_text = node.replace("_", " ").title()
        try:
            query_vector = get_embedding(query_text)
            
            # Call our Postgres function 'match_resources'
            # Hint from Supabase: match_resources(match_count, match_skill_node, match_track, query_embedding)
            response = db.rpc("match_resources", {
                "query_embedding": query_vector,
                "match_skill_node": node,
                "match_track": gap_report.target_track,
                "match_count": 3
            }).execute()
            
            # Extract candidates
            if response.data:
                # We'll just take the top 1 match for each node in this pipeline
                row = response.data[0]
                # Note: table uses 'id' but Candidate expects 'resource_id'
                # If RPC returns 'id' or 'resource_id', we handle it. The SQL provided returns 'id' if the table uses 'id'.
                c = Candidate(
                    resource_id=row.get('resource_id', row.get('id', 'unknown')),
                    title=row['title'],
                    skill_node=row['skill_node'],
                    difficulty=row['difficulty'],
                    url=row['url'],
                    score=row.get('similarity', 0.9)
                )
                candidates.append(c)
        except Exception as e:
            print(f"Error fetching resources for node '{node}': {e}")
            
    return candidates
