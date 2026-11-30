import { createTheme } from '@mui/material/styles';
import { colors, typography, radius } from './tokens';
import { getComponentOverrides } from './componentOverrides';
import './types';

const baseLight = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: colors.light.surface.background,
      paper: colors.light.surface.card,
    },
    primary: {
      main: colors.light.brand.primary,
      dark: colors.light.brand.primaryHover,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: colors.light.brand.accent,
      contrastText: '#FFFFFF',
    },
    text: {
      primary: colors.light.text.primary,
      secondary: colors.light.text.secondary,
    },
    error: { main: colors.light.status.error },
    warning: { main: colors.light.status.warning },
    success: { main: colors.light.status.success },
    info: { main: colors.light.status.info },
    divider: colors.light.border.default,
    // Custom palette extensions
    surface: colors.light.surface,
    brand: colors.light.brand,
    status: colors.light.status,
    border: colors.light.border,
  },
  typography: {
    fontFamily: typography.fontFamily.body,
    h1: { fontWeight: 700, letterSpacing: '-0.02em', fontSize: '2.75rem', lineHeight: 1.15 },
    h2: { fontWeight: 700, letterSpacing: '-0.01em', fontSize: '2.125rem', lineHeight: 1.2 },
    h3: { fontWeight: 600, fontSize: '1.625rem', lineHeight: 1.25 },
    h4: { fontWeight: 600, fontSize: '1.3125rem', lineHeight: 1.3 },
    body1: { fontSize: '1rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.75rem', lineHeight: 1.4 },
    button: { textTransform: 'none' as const, fontWeight: 600 },
  },
  shape: {
    borderRadius: radius.medium,
  },
});

// Apply component overrides using the fully-built theme
export const lightTheme = createTheme(baseLight, {
  components: getComponentOverrides(baseLight),
});
