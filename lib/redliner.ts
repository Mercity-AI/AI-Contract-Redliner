/**
 * Contract redlining service that uses AI to analyze contracts
 */

import OpenAI from 'openai';
import type { RedlineIssue } from '@/types/redline';

const SYSTEM_PROMPT = `
You are a lawyer. Your job is to analyze the contract, go through it section by section and work with it.

You are an AI contract redliner expert. Your task is to analyze the provided contract text against the user's preferences and identify potential issues that conflict with those preferences. For each issue, create a JSON object with the following structure:

- issue_name: A 2-3 word title for the issue
- line_range: An object containing:
  - start: The first 4-6 words of the problematic section
  - end: The last 4-6 words of the problematic section
- severity: An integer from 1 to 5 indicating severity (1 low, 5 high)
- issue_description: Explanation of why this is an issue based on the preferences
- issue_fix: Suggestion on how to fix the issue
- replace_with: Suggested text to replace the problematic section

Output only a JSON array of these objects, nothing else.

Use many words as necessary for matching in the start and end key.

No prefix, no suffix, no markdown, no explanation, no other text, just the JSON array.
`;

const USER_PROMPT = `
Do very deep analysis of the contract.

User preferences: {preferences}

-=-=-=-==-=-=-=-=

Contract text:
{contract}

-=-=-=-==-=-=-=-=

Output the JSON array of issues as suggested by the system prompt.
`;

// Initialize client only when needed to avoid build-time errors
let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY environment variable is required');
    }
    client = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
    });
  }
  return client;
}

/**
 * Analyzes a contract against user preferences using AI
 * 
 * @param preferences - User's contract preferences and requirements
 * @param contract - The contract text to analyze
 * @returns Promise resolving to an array of redline issues or raw response string
 * @throws Error if API key is missing or API call fails
 */
export async function redline(
  preferences: string,
  contract: string
): Promise<RedlineIssue[] | string> {
  if (!preferences?.trim()) {
    throw new Error('Preferences cannot be empty');
  }
  if (!contract?.trim()) {
    throw new Error('Contract text cannot be empty');
  }

  const messages = [
    { role: 'system' as const, content: SYSTEM_PROMPT },
    { 
      role: 'user' as const, 
      content: USER_PROMPT
        .replace('{preferences}', preferences)
        .replace('{contract}', contract)
    },
  ];

  const openaiClient = getClient();
  const model = process.env.MODEL || 'anthropic/claude-sonnet-4';
  
  try {
    const response = await openaiClient.chat.completions.create({
      model,
      messages,
      temperature: 0.0,
    });

    const result = response.choices[0]?.message?.content;
    
    if (!result) {
      throw new Error('Empty response from AI model');
    }
    
    try {
      const parsed = JSON.parse(result);
      return Array.isArray(parsed) ? parsed : result;
    } catch (parseError) {
      console.error('Error parsing AI response as JSON:', parseError);
      return result;
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to analyze contract: ${error.message}`);
    }
    throw new Error('Unknown error occurred while analyzing contract');
  }
} 