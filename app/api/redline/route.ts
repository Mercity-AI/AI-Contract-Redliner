import { NextRequest, NextResponse } from 'next/server';
import { redline } from '@/lib/redliner';
import type { RedlineRequest, RedlineResponse, RedlineIssue } from '@/types/redline';
import { calculateSummary } from '@/utils/severity';

export async function POST(request: NextRequest) {
  try {
    let body: RedlineRequest;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { preferences, contract } = body;

    if (!preferences?.trim() || !contract?.trim()) {
      return NextResponse.json(
        { error: 'Both preferences and contract are required and cannot be empty' },
        { status: 400 }
      );
    }

    // Call the redline function
    const result = await redline(preferences, contract);

    // Handle both JSON and string responses
    let issues: RedlineIssue[] = [];
    if (typeof result === 'string') {
      try {
        issues = JSON.parse(result);
      } catch (error) {
        return NextResponse.json(
          { error: 'Invalid response format from AI model' },
          { status: 500 }
        );
      }
    } else if (Array.isArray(result)) {
      issues = result;
    } else {
      return NextResponse.json(
        { error: 'Unexpected response format from AI model' },
        { status: 500 }
      );
    }

    // Validate and clean the issues
    const validIssues = issues.filter((item): item is RedlineIssue => {
      return (
        item &&
        typeof item === 'object' &&
        typeof item.issue_name === 'string' &&
        typeof item.line_range === 'object' &&
        item.line_range !== null &&
        typeof item.line_range.start === 'string' &&
        typeof item.line_range.end === 'string' &&
        typeof item.severity === 'number' &&
        typeof item.issue_description === 'string' &&
        typeof item.issue_fix === 'string' &&
        typeof item.replace_with === 'string'
      );
    });

    // Create summary statistics using utility function
    const summary = calculateSummary(validIssues);

    const response: RedlineResponse = {
      issues: validIssues,
      summary
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error processing redline request:', error);
    
    const errorMessage = error instanceof Error 
      ? error.message 
      : 'Internal server error';
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
} 