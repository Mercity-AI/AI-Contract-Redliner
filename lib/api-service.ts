/**
 * API service functions for interacting with the contract redlining API
 */

import type { RedlineRequest, RedlineResponse } from '@/types/redline';

interface ApiError {
  error?: string;
}

/**
 * Validates request parameters before making API calls
 */
function validateRequest(preferences: string, contract: string): void {
  if (!preferences?.trim()) {
    throw new Error('Preferences cannot be empty');
  }
  if (!contract?.trim()) {
    throw new Error('Contract text cannot be empty');
  }
}

/**
 * Handles API errors consistently
 */
async function handleApiError(response: Response): Promise<never> {
  let errorMessage = `HTTP error! status: ${response.status}`;
  try {
    const errorData: ApiError = await response.json();
    if (errorData.error) {
      errorMessage = errorData.error;
    }
  } catch {
    // If JSON parsing fails, use default error message
  }
  throw new Error(errorMessage);
}

/**
 * Analyzes a contract against user preferences using the real API endpoint
 */
export async function analyzeContract(
  preferences: string,
  contract: string
): Promise<RedlineResponse> {
  validateRequest(preferences, contract);

  try {
    const response = await fetch('/api/redline', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        preferences,
        contract,
      } satisfies RedlineRequest),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data: RedlineResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to analyze contract: Unknown error');
  }
}

/**
 * Analyzes a contract using the mock API endpoint (for testing)
 */
export async function analyzeContractMock(
  preferences: string,
  contract: string
): Promise<RedlineResponse> {
  validateRequest(preferences, contract);

  try {
    const response = await fetch('/api/redline_mock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        preferences,
        contract,
      } satisfies RedlineRequest),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data: RedlineResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to analyze contract: Unknown error');
  }
}

/**
 * Checks the health status of the API
 */
export async function healthCheck(): Promise<{ status: string; service: string }> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`API health check failed: ${error.message}`);
    }
    throw new Error('API health check failed: Unknown error');
  }
} 