from sentence_transformers import SentenceTransformer

# Load model once at startup
_model = SentenceTransformer("all-MiniLM-L6-v2")

def get_embedding(text: str) -> list[float]:
    """
    Generate an embedding vector for a given text using sentence-transformers.
    Returns a 384-dimensional float vector.
    """
    vector = _model.encode(text)
    return vector.tolist()
