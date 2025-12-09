"""
Contract redlining module that analyzes contracts against user preferences.
"""

import json
import os
from typing import List, Dict, Any, Union
from dotenv import load_dotenv
from utils import call_model
from PROMPTS import SYSTEM_PROMPT, USER_PROMPT

load_dotenv()

MODEL = os.getenv("MODEL", "anthropic/claude-sonnet-4")


def redline(preferences: str, contract: str) -> Union[List[Dict[str, Any]], str]:
    """
    Analyze a contract against user preferences and return identified issues.
    
    Args:
        preferences: User's contract preferences and requirements
        contract: The contract text to analyze
    
    Returns:
        A list of issue dictionaries if parsing succeeds, otherwise the raw response string.
        Each issue dictionary contains:
        - issue_name: Short title for the issue
        - line_range: Dict with 'start' and 'end' keys indicating text location
        - severity: Integer from 1-5 indicating severity level
        - issue_description: Explanation of why this is an issue
        - issue_fix: Suggestion on how to fix the issue
        - replace_with: Suggested replacement text
    
    Raises:
        ValueError: If preferences or contract is empty
        Exception: If the model call fails
    """
    if not preferences or not preferences.strip():
        raise ValueError("Preferences cannot be empty")
    if not contract or not contract.strip():
        raise ValueError("Contract text cannot be empty")
    
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": USER_PROMPT.format(preferences=preferences, contract=contract)},
    ]
    
    response = call_model(MODEL, messages)
    
    try:
        parsed_response = json.loads(response)
        if isinstance(parsed_response, list):
            return parsed_response
        return response
    except json.JSONDecodeError:
        # Return raw response if JSON parsing fails
        return response


if __name__ == "__main__":
    from rich import print
    
    preferences = "I prefer short term contracts under 1 year, and no non-compete clauses."

    with open("contract.txt", "r", encoding="utf-8") as f:
        contract = f.read()

    result = redline(preferences, contract)
    print(result)

    with open("redlined_contract.txt", "w", encoding="utf-8") as f:
        f.write(json.dumps(result, indent=4))