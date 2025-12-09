"""
Utility functions for interacting with AI models via OpenRouter
"""

import os
from typing import List, Dict, Any, Optional
from openai import OpenAI
from dotenv import load_dotenv
from PROMPTS import SYSTEM_PROMPT, USER_PROMPT

load_dotenv()

# Initialize client lazily to avoid build-time errors
_client: Optional[OpenAI] = None


def get_client() -> OpenAI:
    """Get or create the OpenAI client instance."""
    global _client
    if _client is None:
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            raise ValueError("OPENROUTER_API_KEY environment variable is required")
        _client = OpenAI(
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1"
        )
    return _client


def call_model(
    model: str,
    messages: List[Dict[str, str]],
    temperature: float = 0.0
) -> str:
    """
    Call an AI model with the given parameters.
    
    Args:
        model: The model identifier to use
        messages: List of message dictionaries with 'role' and 'content' keys
        temperature: Sampling temperature (0.0 for deterministic output)
    
    Returns:
        The content of the model's response message
    
    Raises:
        ValueError: If API key is not configured
        Exception: If the API call fails
    """
    client = get_client()
    response = client.chat.completions.create(
        model=model,
        messages=messages,
        temperature=temperature,
    )
    return response.choices[0].message.content or ""