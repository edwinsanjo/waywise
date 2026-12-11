export type ThemeMode = 'light' | 'dark';

export type SemanticTone = 'safe' | 'caution' | 'sos' | 'neutral' | 'info';

export interface SafeRouteThemePalette {
  mode: ThemeMode;
  canvas: string;
  surface: string;
  subtleSurface: string;
  hairline: string;
  primary: string;
  onPrimary: string;
  text: string;
  mutedText: string;
  railBackground: string;
  railForeground: string;
  railMuted: string;
  safe: string;
  safeContainer: string;
  caution: string;
  cautionContainer: string;
  sos: string;
  sosContainer: string;
  info: string;
  infoContainer: string;
}

export const LIGHT_PALETTE: SafeRouteThemePalette = {
  mode: 'light',
  canvas: '#f2f5f9',
  surface: '#ffffff',
  subtleSurface: '#e7edf5',
  hairline: '#c8d4e3',
  primary: '#0b132b',
  onPrimary: '#ffffff',
  text: '#0b132b',
  mutedText: '#3a506b',
  railBackground: '#0b132b',
  railForeground: '#f1f5f9',
  railMuted: '#8da2bd',
  safe: '#2b8c8a',
  safeContainer: '#e5f5f4',
  caution: '#b45309',
  cautionContainer: '#fef3c7',
  sos: '#dc2626',
  sosContainer: '#fee2e2',
  info: '#1c2541',
  infoContainer: '#e7edf5',
};

export const DARK_PALETTE: SafeRouteThemePalette = {
  mode: 'dark',
  canvas: '#0b132b',
  surface: '#1c2541',
  subtleSurface: '#131b35',
  hairline: '#3a506b',
  primary: '#5bc0be',
  onPrimary: '#0b132b',
  text: '#f1f5f9',
  mutedText: '#8da2bd',
  railBackground: '#0b132b',
  railForeground: '#f1f5f9',
  railMuted: '#8da2bd',
  safe: '#5bc0be',
  safeContainer: 'rgba(91, 192, 190, 0.14)',
  caution: '#f59e0b',
  cautionContainer: 'rgba(245, 158, 11, 0.14)',
  sos: '#ef4444',
  sosContainer: 'rgba(239, 68, 68, 0.15)',
  info: '#7dd3fc',
  infoContainer: 'rgba(125, 211, 252, 0.12)',
};

export function getPalette(mode: ThemeMode): SafeRouteThemePalette {
  return mode === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

export function getSafetyScoreTone(score: number): SemanticTone {
  if (score >= 85) return 'safe';
  if (score >= 70) return 'caution';
  return 'sos';
}

export function getSeverityTone(severity: string): SemanticTone {
  switch (severity.toLowerCase()) {
    case 'critical':
    case 'high':
      return 'sos';
    case 'medium':
      return 'caution';
    case 'low':
      return 'info';
    default:
      return 'neutral';
  }
}

export function getReportStatusTone(status: string): SemanticTone {
  switch (status.toLowerCase()) {
    case 'verified':
      return 'safe';
    case 'pending':
      return 'caution';
    case 'dismissed':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function getSosStatusTone(status: string): SemanticTone {
  switch (status.toLowerCase()) {
    case 'active':
      return 'sos';
    case 'resolved':
      return 'safe';
    case 'cancelled':
      return 'neutral';
    default:
      return 'caution';
  }
}

export function getJourneyStatusTone(status: string): SemanticTone {
  switch (status.toLowerCase()) {
    case 'checked_in':
      return 'safe';
    case 'active':
      return 'caution';
    case 'missed':
      return 'sos';
    default:
      return 'neutral';
  }
}
