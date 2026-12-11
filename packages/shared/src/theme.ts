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
  canvas: '#f5f6f3',
  surface: '#ffffff',
  subtleSurface: '#eceff3',
  hairline: '#dde3ea',
  primary: '#0e1b2e',
  onPrimary: '#ffffff',
  text: '#0f172a',
  mutedText: '#526173',
  railBackground: '#101d30',
  railForeground: '#f1f5f9',
  railMuted: '#94a3b8',
  safe: '#0d9488',
  safeContainer: '#e6f6f4',
  caution: '#b45309',
  cautionContainer: '#fef3c7',
  sos: '#dc2626',
  sosContainer: '#fee2e2',
  info: '#1d4ed8',
  infoContainer: '#dbeafe',
};

export const DARK_PALETTE: SafeRouteThemePalette = {
  mode: 'dark',
  canvas: '#0a111c',
  surface: '#131f31',
  subtleSurface: '#1a293f',
  hairline: '#283a54',
  primary: '#38bdf8',
  onPrimary: '#081423',
  text: '#f1f5f9',
  mutedText: '#94a3b8',
  railBackground: '#080e17',
  railForeground: '#e2e8f0',
  railMuted: '#64748b',
  safe: '#2dd4bf',
  safeContainer: '#0f3534',
  caution: '#fbbf24',
  cautionContainer: '#3a290d',
  sos: '#f87171',
  sosContainer: '#3f1619',
  info: '#60a5fa',
  infoContainer: '#172554',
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
