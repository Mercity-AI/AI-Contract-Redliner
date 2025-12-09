/**
 * Validation utilities for contract redlining
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validates user preferences input
 */
export function validatePreferences(preferences: string): ValidationResult {
  const errors: string[] = [];

  if (!preferences || !preferences.trim()) {
    errors.push('Preferences cannot be empty');
  } else if (preferences.trim().length < 10) {
    errors.push('Preferences should be at least 10 characters long');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates contract text input
 */
export function validateContract(contract: string): ValidationResult {
  const errors: string[] = [];

  if (!contract || !contract.trim()) {
    errors.push('Contract text cannot be empty');
  } else if (contract.trim().length < 50) {
    errors.push('Contract text should be at least 50 characters long');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validates both preferences and contract together
 */
export function validateRedlineRequest(
  preferences: string,
  contract: string
): ValidationResult {
  const prefResult = validatePreferences(preferences);
  const contractResult = validateContract(contract);

  return {
    isValid: prefResult.isValid && contractResult.isValid,
    errors: [...prefResult.errors, ...contractResult.errors],
  };
}
