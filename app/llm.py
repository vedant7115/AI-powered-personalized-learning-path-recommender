import os
import time
from typing import Any, Dict, List
import groq

DEFAULT_MODEL = "openai/gpt-oss-120b"

class LLMError(Exception):
    """Raised when the LLM call fails after retries."""
    pass

def get_llm_client():
    return groq.Groq(api_key=os.environ.get("GROQ_API_KEY", "dummy_key"))

def call_llm(messages: List[Dict[str, str]], response_format: Dict[str, str] = None, temperature: float = 0.7, timeout: float = 8.0) -> Any:
    """
    Wraps the Groq LLM call with a resilience layer:
    1. 8s timeout.
    2. Immediate retry on failure.
    3. Raises LLMError on second failure, allowing the caller to use a deterministic fallback.
    """
    client = get_llm_client()
    
    kwargs = {
        "model": DEFAULT_MODEL,
        "messages": messages,
        "temperature": temperature,
        "timeout": timeout
    }
    if response_format:
        kwargs["response_format"] = response_format

    for attempt in range(2):
        try:
            response = client.chat.completions.create(**kwargs)
            return response.choices[0].message.content
        except Exception as e:
            print(f"LLM call failed (attempt {attempt + 1}): {e}")
            if attempt == 1:
                raise LLMError("LLM call failed after retries.") from e
            # Immediate retry
