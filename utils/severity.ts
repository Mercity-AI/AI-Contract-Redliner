/**
 * Utility functions for working with severity levels
 */

import { SeverityLevel, SEVERITY_CONFIGS, SEVERITY_THRESHOLDS } from '@/constants/severity';

export function getSeverityConfig(severity: number) {
  const level = Math.max(1, Math.min(5, severity)) as SeverityLevel;
  return SEVERITY_CONFIGS[level] || SEVERITY_CONFIGS[SeverityLevel.LOW];
}

export function getSeverityLabel(severity: number): string {
  return getSeverityConfig(severity).label;
}

export function getSeverityColorClasses(severity: number, isAccepted: boolean, isRejected: boolean): string {
  const config = getSeverityConfig(severity);
  const opacity = isRejected ? 'opacity-50' : '';
  
  if (isAccepted) {
    return `bg-green-100 border border-green-500 text-green-900 ${opacity}`;
  }
  if (isRejected) {
    return `bg-red-100 border border-red-500 text-red-900 ${opacity}`;
  }
  
  return `${config.color.bg} border ${config.color.border} ${config.color.text} ${opacity}`;
}

export function getSeverityBadgeClasses(severity: number): string {
  const config = getSeverityConfig(severity);
  return `${config.color.bg} ${config.color.text} border-${config.color.border}`;
}

export function categorizeSeverity(severity: number): 'high' | 'medium' | 'low' {
  if (severity >= SEVERITY_THRESHOLDS.HIGH) return 'high';
  if (severity >= SEVERITY_THRESHOLDS.MEDIUM_MIN && severity <= SEVERITY_THRESHOLDS.MEDIUM_MAX) return 'medium';
  return 'low';
}

export function calculateSummary(issues: Array<{ severity: number }>) {
  const totalIssues = issues.length;
  const highSeverityIssues = issues.filter(i => i.severity >= SEVERITY_THRESHOLDS.HIGH).length;
  const mediumSeverityIssues = issues.filter(
    i => i.severity >= SEVERITY_THRESHOLDS.MEDIUM_MIN && i.severity <= SEVERITY_THRESHOLDS.MEDIUM_MAX
  ).length;
  const lowSeverityIssues = issues.filter(i => i.severity === SEVERITY_THRESHOLDS.LOW).length;
  const averageSeverity = totalIssues > 0
    ? issues.reduce((sum, i) => sum + i.severity, 0) / totalIssues
    : 0;

  return {
    total_issues: totalIssues,
    high_severity_issues: highSeverityIssues,
    medium_severity_issues: mediumSeverityIssues,
    low_severity_issues: lowSeverityIssues,
    average_severity: averageSeverity,
  };
}
