import os
from supabase import create_client, Client

# Use dummy defaults so it doesn't crash if not configured yet
SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://localhost:8000")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "dummy_key")

# Cache the client instance
_db_client = None

def get_db() -> Client:
    global _db_client
    if _db_client is None:
        try:
            _db_client = create_client(SUPABASE_URL, SUPABASE_KEY)
        except Exception as e:
            print(f"Warning: Failed to initialize Supabase client: {e}")
            # Return a dummy class if client creation fails (e.g. invalid URL)
            class DummyClient:
                def rpc(self, *args, **kwargs):
                    class DummyResponse:
                        def execute(self):
                            class DummyData:
                                data = []
                            return DummyData()
                    return DummyResponse()
            _db_client = DummyClient()
            
    return _db_client
