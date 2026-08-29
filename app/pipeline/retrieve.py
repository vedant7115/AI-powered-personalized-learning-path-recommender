import json
from pathlib import Path
from app.models import GapReport, Candidate
from app.db import get_db

# Canonical backend_developer skill nodes — used to infer track when the
# local seed JSON has no "track" field (resources.json predates the field).
_BACKEND_NODES = {
    "python_basics", "advanced_python", "sql_fundamentals",
    "relational_databases", "auth", "fastapi", "docker", "kubernetes"
}


def _infer_track(skill_node: str) -> str:
    return "backend_developer" if skill_node in _BACKEND_NODES else "data_analyst"


def retrieve_resources(gap_report: GapReport) -> list[Candidate]:
    """Retrieves best matching resources for each missing skill node.

    Strategy (no torch / sentence-transformers needed at request time):
    1. Try Supabase: direct equality filter by track + skill_node.
    2. Fall back to local seed/resources.json with the same filter.
    Score is always 1.0 — at this data scale exact-match is sufficient.
    """
    db = get_db()
    candidates = []

    for skill_node in gap_report.priority_order:
        # ── Attempt 1: Supabase direct filter ───────────────────────────
        try:
            response = (
                db.table("resources")
                .select("resource_id, title, skill_node, difficulty, url")
                .eq("track", gap_report.target_track)
                .eq("skill_node", skill_node)
                .limit(1)
                .execute()
            )
            rows = response.data or []
            if rows:
                row = rows[0]
                candidates.append(Candidate(
                    resource_id=row.get("resource_id", "unknown"),
                    title=row["title"],
                    skill_node=row["skill_node"],
                    difficulty=row["difficulty"],
                    url=row["url"],
                    score=1.0,
                ))
                continue  # Got a DB hit, move to next node
        except Exception as e:
            print(f"Supabase fetch failed for node '{skill_node}': {e}. Trying local JSON.")

        # ── Attempt 2: Local seed/resources.json ────────────────────────
        try:
            seed_path = Path(__file__).resolve().parent.parent.parent / "seed" / "resources.json"
            with open(seed_path) as f:
                seed_data = json.load(f)

            for r in seed_data:
                if r.get("skill_node") != skill_node:
                    continue
                # Infer track for older seed entries that lack the field
                row_track = r.get("track") or _infer_track(skill_node)
                if row_track != gap_report.target_track:
                    continue
                candidates.append(Candidate(
                    resource_id=r.get("resource_id", "unknown"),
                    title=r["title"],
                    skill_node=r["skill_node"],
                    difficulty=r["difficulty"],
                    url=r["url"],
                    score=1.0,
                ))
                break  # Take first local match per node
        except Exception as e:
            print(f"Local JSON fallback failed for node '{skill_node}': {e}")

    return candidates
