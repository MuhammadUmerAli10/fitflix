import { type Theme, type Components, alpha } from '@mui/material/styles';
import { radius, shadows, gradients } from './tokens';

export function getComponentOverrides(theme: Theme): Components<Theme> {
  const isDark = theme.palette.mode === 'dark';
  const brandPrimary = theme.palette.brand.primary;
  const brandAccent = theme.palette.brand.accent;

  return {
    MuiCssBaseline: {
      styleOverrides: {
        // Global focus ring — purple glow on all interactive elements
        '*, *::before, *::after': {
          boxSizing: 'border-box',
        },
        '*:focus-visible': {
          outline: 'none',
          boxShadow: `${shadows.purpleGlowFocus} !important`,
          borderRadius: radius.small,
        },
        body: {
          backgroundColor: theme.palette.surface.background,
          color: theme.palette.text.primary,
          scrollBehavior: 'smooth',
        },
        // Branded scrollbar
        '::-webkit-scrollbar': {
          width: 8,
          height: 8,
        },
        '::-webkit-scrollbar-track': {
          background: theme.palette.surface.elevated,
        },
        '::-webkit-scrollbar-thumb': {
          background: alpha(brandPrimary, 0.3),
          borderRadius: 4,
          '&:hover': {
            background: alpha(brandPrimary, 0.5),
          },
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: radius.medium,
          textTransform: 'none' as const,
          fontWeight: 600,
          padding: '10px 24px',
          transition: `all ${200}ms ease-out`,
          position: 'relative' as const,
          '&:active': {
            transform: 'scale(0.98)',
          },
        },
        containedPrimary: {
          background: isDark ? gradients.primaryDark : gradients.primaryLight,
          boxShadow: shadows.purpleGlow,
          '&:hover': {
            background: isDark ? gradients.primaryDark : gradients.primaryLight,
            boxShadow: shadows.purpleGlowHover,
            transform: 'translateY(-2px)',
            filter: 'brightness(1.1)',
          },
          '&:active': {
            transform: 'scale(0.98)',
            boxShadow: shadows.purpleGlow,
          },
        },
        outlinedPrimary: {
          borderColor: alpha(brandPrimary, 0.5),
          '&:hover': {
            borderColor: brandPrimary,
            backgroundColor: alpha(brandPrimary, 0.08),
            transform: 'translateY(-1px)',
          },
        },
        textPrimary: {
          '&:hover': {
            backgroundColor: alpha(brandPrimary, 0.08),
          },
        },
        sizeSmall: {
          padding: '6px 16px',
          fontSize: '0.8125rem',
        },
        sizeLarge: {
          padding: '14px 32px',
          fontSize: '1rem',
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: `all ${200}ms ease-out`,
          '&:hover': {
            backgroundColor: alpha(brandPrimary, 0.08),
            transform: 'scale(1.05)',
          },
          '&:active': {
            transform: 'scale(0.92)',
          },
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: theme.palette.surface.card,
          color: theme.palette.text.primary,
          border: `1px solid ${theme.palette.border.default}`,
          borderRadius: radius.medium,
          boxShadow: shadows.card,
          transition: `all ${200}ms ease-out`,
          overflow: 'hidden' as const,
          position: 'relative' as const,
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.medium,
          transition: `all ${200}ms ease-out`,
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(brandPrimary, 0.5),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: brandPrimary,
            borderWidth: 2,
          },
          '&.Mui-focused': {
            boxShadow: shadows.purpleGlowFocusSubtle,
          },
        },
        notchedOutline: {
          borderColor: theme.palette.border.default,
          transition: `all ${200}ms ease-out`,
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          '&.Mui-focused': {
            color: brandPrimary,
          },
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          backgroundColor: theme.palette.surface.card,
          color: theme.palette.text.primary,
          border: `1px solid ${theme.palette.border.default}`,
          borderRadius: radius.large,
          boxShadow: shadows.modal,
        },
      },
      defaultProps: {
        slotProps: {
          backdrop: {
            sx: {
              backgroundColor: isDark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(15, 23, 42, 0.4)',
              backdropFilter: 'blur(8px)',
            },
          },
        },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          backgroundColor: theme.palette.surface.card,
          color: theme.palette.text.primary,
          borderColor: theme.palette.border.default,
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: alpha(theme.palette.surface.card, 0.8),
          color: theme.palette.text.primary,
          backdropFilter: 'blur(20px)',
          boxShadow: shadows.appBar,
          borderBottom: `1px solid ${alpha(theme.palette.border.default, 0.5)}`,
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: radius.small,
          fontWeight: 500,
          transition: `all ${150}ms ease-out`,
        },
        filled: {
          backgroundColor: alpha(brandPrimary, 0.12),
          color: brandPrimary,
          '&:hover': {
            backgroundColor: alpha(brandPrimary, 0.2),
          },
        },
        outlined: {
          borderColor: alpha(brandPrimary, 0.3),
          '&:hover': {
            backgroundColor: alpha(brandPrimary, 0.06),
          },
        },
      },
    },

    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: theme.palette.surface.elevated,
          '&::after': {
            background: `linear-gradient(90deg, transparent, ${alpha(brandPrimary, 0.08)}, transparent)`,
          },
        },
      },
    },

    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: theme.palette.surface.card,
          color: theme.palette.text.primary,
          border: `1px solid ${theme.palette.border.default}`,
          borderRadius: `${radius.medium}px !important`,
          boxShadow: 'none',
          '&::before': {
            display: 'none',
          },
          '&.Mui-expanded': {
            margin: 0,
            borderColor: alpha(brandPrimary, 0.3),
            borderLeftColor: brandPrimary,
            borderLeftWidth: 3,
          },
        },
      },
    },

    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          '&.Mui-expanded': {
            minHeight: 48,
          },
        },
        expandIconWrapper: {
          transition: `transform ${200}ms ease-out`,
          color: theme.palette.text.secondary,
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none' as const,
          fontWeight: 600,
          minHeight: 44,
          borderRadius: radius.medium,
          transition: `all ${200}ms ease-out`,
          '&.Mui-selected': {
            color: brandPrimary,
          },
        },
      },
    },

    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: '100%',
          borderRadius: radius.medium,
          backgroundColor: alpha(brandPrimary, 0.1),
          zIndex: 0,
        },
        root: {
          '& .MuiTab-root': {
            zIndex: 1,
          },
        },
      },
    },

    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: theme.palette.surface.elevated,
            fontWeight: 600,
            color: theme.palette.text.secondary,
            borderBottom: `2px solid ${theme.palette.border.default}`,
          },
        },
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: `background-color ${150}ms ease-out`,
          '&:hover': {
            backgroundColor: `${alpha(brandPrimary, 0.04)} !important`,
          },
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${theme.palette.border.default}`,
        },
      },
    },

    MuiPagination: {
      styleOverrides: {
        root: {
          '& .MuiPaginationItem-root': {
            borderRadius: radius.small,
            fontWeight: 500,
            transition: `all ${200}ms ease-out`,
            '&.Mui-selected': {
              backgroundColor: brandPrimary,
              color: '#FFFFFF',
              boxShadow: shadows.purpleGlow,
              '&:hover': {
                backgroundColor: theme.palette.brand.primaryHover,
              },
            },
          },
        },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: radius.medium,
          border: `1px solid`,
          fontWeight: 500,
        },
        standardSuccess: {
          borderColor: alpha(theme.palette.status.success, 0.3),
          borderLeft: `4px solid ${theme.palette.status.success}`,
        },
        standardError: {
          borderColor: alpha(theme.palette.status.error, 0.3),
          borderLeft: `4px solid ${theme.palette.status.error}`,
        },
        standardWarning: {
          borderColor: alpha(theme.palette.status.warning, 0.3),
          borderLeft: `4px solid ${theme.palette.status.warning}`,
        },
        standardInfo: {
          borderColor: alpha(theme.palette.status.info, 0.3),
          borderLeft: `4px solid ${theme.palette.status.info}`,
        },
      },
    },

    MuiSwitch: {
      styleOverrides: {
        root: {
          padding: 8,
        },
        switchBase: {
          '&.Mui-checked': {
            color: '#fff',
            '& + .MuiSwitch-track': {
              background: isDark ? gradients.accentDark : gradients.accent,
              opacity: 1,
            },
          },
        },
        track: {
          borderRadius: 22 / 2,
          backgroundColor: theme.palette.surface.elevated,
          opacity: 1,
          transition: `all ${200}ms ease-out`,
        },
        thumb: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        },
      },
    },

    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: theme.palette.border.default,
          transition: `all ${200}ms ease-out`,
          '&.Mui-checked': {
            color: brandPrimary,
            animation: 'checkBounce 300ms ease-out',
          },
          '@keyframes checkBounce': {
            '0%': { transform: 'scale(0.8)' },
            '50%': { transform: 'scale(1.1)' },
            '100%': { transform: 'scale(1)' },
          },
        },
      },
    },

    MuiRadio: {
      styleOverrides: {
        root: {
          color: theme.palette.border.default,
          '&.Mui-checked': {
            color: brandPrimary,
          },
        },
      },
    },

    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: theme.palette.border.default,
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: isDark ? theme.palette.surface.elevated : theme.palette.text.primary,
          color: isDark ? theme.palette.text.primary : '#FFFFFF',
          borderRadius: radius.small,
          fontSize: '0.75rem',
          fontWeight: 500,
          boxShadow: shadows.card,
        },
      },
    },
  };
}
