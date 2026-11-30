// FitFlix Design Tokens — Single source of truth
// All color, spacing, radius, shadow, and motion values

export const colors = {
  light: {
    surface: {
      background: '#F7F8FA',
      card: '#FFFFFF',
      elevated: '#F1F3F6',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    border: {
      default: '#E2E8F0',
    },
    brand: {
      primary: '#6D28D9',
      primaryHover: '#5B21B6',
      accent: '#0EA5E9',
    },
    status: {
      success: '#16A34A',
      warning: '#D97706',
      error: '#DC2626',
      info: '#2563EB',
    },
  },
  dark: {
    surface: {
      background: '#12161F',
      card: '#1E2532',
      elevated: '#232C3A',
    },
    text: {
      primary: '#F8FAFC',
      secondary: '#CBD5E1',
    },
    border: {
      default: '#334155',
    },
    brand: {
      primary: '#8B5CF6',
      primaryHover: '#7C3AED',
      accent: '#38BDF8',
    },
    status: {
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#60A5FA',
    },
  },
} as const;

export const typography = {
  fontFamily: {
    body: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    display: '"Sora", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
} as const;

export const spacing = [0, 4, 8, 12, 16, 24, 32, 40, 48, 64] as const;

export const radius = {
  small: 6,
  medium: 10,
  large: 16,
} as const;

export const shadows = {
  card: '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)',
  cardHover: '0 8px 30px rgba(0,0,0,0.12)',
  modal: '0 16px 48px rgba(0,0,0,0.2)',
  appBar: '0 1px 2px rgba(0,0,0,0.05)',
  purpleGlow: '0 4px 14px rgba(139, 92, 246, 0.39)',
  purpleGlowHover: '0 6px 20px rgba(139, 92, 246, 0.5)',
  purpleGlowFocus: '0 0 0 3px rgba(109, 40, 217, 0.4)',
  purpleGlowFocusSubtle: '0 0 0 3px rgba(109, 40, 217, 0.15)',
  redGlow: '0 4px 14px rgba(220, 38, 38, 0.39)',
} as const;

export const motion = {
  fast: '150ms ease-out',
  standard: '200ms ease-out',
  expressive: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export const gradients = {
  primaryLight: 'linear-gradient(135deg, #6D28D9 0%, #7C3AED 50%, #8B5CF6 100%)',
  primaryDark: 'linear-gradient(135deg, #7C3AED 0%, #8B5CF6 50%, #A78BFA 100%)',
  accent: 'linear-gradient(135deg, #6D28D9 0%, #0EA5E9 100%)',
  accentDark: 'linear-gradient(135deg, #8B5CF6 0%, #38BDF8 100%)',
} as const;
