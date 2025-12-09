/**
 * Shared type definitions for the contract redlining application
 */

export interface RedlineIssue {
  issue_name: string;
  line_range: {
    start: string;
    end: string;
  };
  severity: number;
  issue_description: string;
  issue_fix: string;
  replace_with: string;
}

export interface RedlineRequest {
  preferences: string;
  contract: string;
}

export interface RedlineSummary {
  total_issues: number;
  high_severity_issues: number;
  medium_severity_issues: number;
  low_severity_issues: number;
  average_severity: number;
}

export interface RedlineResponse {
  issues: RedlineIssue[];
  summary: RedlineSummary;
}
