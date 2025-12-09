/**
 * Constants for issue severity levels and their associated metadata
 */

export enum SeverityLevel {
  LOW = 1,
  MEDIUM_LOW = 2,
  MEDIUM = 3,
  HIGH = 4,
  CRITICAL = 5,
}

export interface SeverityConfig {
  level: SeverityLevel;
  label: string;
  color: {
    bg: string;
    border: string;
    text: string;
  };
  icon: string;
}

export const SEVERITY_CONFIGS: Record<SeverityLevel, SeverityConfig> = {
  [SeverityLevel.LOW]: {
    level: SeverityLevel.LOW,
    label: 'Info',
    color: {
      bg: 'bg-gray-50',
      border: 'border-gray-300',
      text: 'text-gray-800',
    },
    icon: 'Info',
  },
  [SeverityLevel.MEDIUM_LOW]: {
    level: SeverityLevel.MEDIUM_LOW,
    label: 'Low',
    color: {
      bg: 'bg-blue-50',
      border: 'border-blue-300',
      text: 'text-blue-800',
    },
    icon: 'Zap',
  },
  [SeverityLevel.MEDIUM]: {
    level: SeverityLevel.MEDIUM,
    label: 'Medium',
    color: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      text: 'text-yellow-800',
    },
    icon: 'AlertCircle',
  },
  [SeverityLevel.HIGH]: {
    level: SeverityLevel.HIGH,
    label: 'High',
    color: {
      bg: 'bg-orange-50',
      border: 'border-orange-300',
      text: 'text-orange-800',
    },
    icon: 'AlertTriangle',
  },
  [SeverityLevel.CRITICAL]: {
    level: SeverityLevel.CRITICAL,
    label: 'Critical',
    color: {
      bg: 'bg-red-50',
      border: 'border-red-300',
      text: 'text-red-800',
    },
    icon: 'XCircle',
  },
};

export const SEVERITY_THRESHOLDS = {
  HIGH: 4,
  MEDIUM_MIN: 2,
  MEDIUM_MAX: 3,
  LOW: 1,
} as const;
