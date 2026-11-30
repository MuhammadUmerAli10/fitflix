import { createTheme } from '@mui/material/styles';
import { colors, typography, radius } from './tokens';
import { getComponentOverrides } from './componentOverrides';
import './types';

const baseDark = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: colors.dark.surface.background,
      paper: colors.dark.surface.card,
    },
    primary: {
      main: colors.dark.brand.primary,
      dark: colors.dark.brand.primaryHover,
      light: '#A78BFA',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: colors.dark.brand.accent,
      contrastText: '#FFFFFF',
    },
    text: {
      primary: colors.dark.text.primary,
      secondary: colors.dark.text.secondary,
    },
    error: { main: colors.dark.status.error },
    warning: { main: colors.dark.status.warning },
    success: { main: colors.dark.status.success },
    info: { main: colors.dark.status.info },
    divider: colors.dark.border.default,
    // Custom palette extensions
    surface: colors.dark.surface,
    brand: colors.dark.brand,
    status: colors.dark.status,
    border: colors.dark.border,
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
export const darkTheme = createTheme(baseDark, {
  components: getComponentOverrides(baseDark),
});
