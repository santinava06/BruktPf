import { createTheme } from '@mui/material/styles';

// ── Shadows: 3 levels only ──
const lightShadows = [
  'none',
  '0 1px 2px rgba(0,0,0,0.05)',                           // subtle
  '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)', // default
  '0 4px 12px rgba(0,0,0,0.08)',                           // medium
  '0 4px 12px rgba(0,0,0,0.08)',                           // medium (dup)
  '0 4px 12px rgba(0,0,0,0.08)',                           // medium (dup)
  ...Array(19).fill('none'),
];

const darkShadows = [
  'none',
  '0 1px 2px rgba(0,0,0,0.3)',
  '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
  '0 4px 12px rgba(0,0,0,0.4)',
  '0 4px 12px rgba(0,0,0,0.4)',
  '0 4px 12px rgba(0,0,0,0.4)',
  ...Array(19).fill('none'),
];

function buildPalette(mode) {
  if (mode === 'dark') {
    return {
      mode: 'dark',
      primary:   { main: '#4F8CFF', light: '#7BAAFF', dark: '#3370E0', contrastText: '#FFFFFF' },
      secondary: { main: '#6B7280', light: '#9CA3AF', dark: '#4B5563', contrastText: '#FFFFFF' },
      error:     { main: '#EF4444', light: '#F87171', dark: '#DC2626' },
      warning:   { main: '#F59E0B', light: '#FBBF24', dark: '#D97706' },
      success:   { main: '#22C55E', light: '#4ADE80', dark: '#16A34A' },
      info:      { main: '#4F8CFF', light: '#7BAAFF', dark: '#3370E0' },
      background: { default: '#0F1115', paper: '#171A20' },
      text:       { primary: '#FFFFFF', secondary: '#9CA3AF' },
      divider:    '#242933',
    };
  }
  return {
    mode: 'light',
    primary:   { main: '#4F8CFF', light: '#7BAAFF', dark: '#3370E0', contrastText: '#FFFFFF' },
    secondary: { main: '#6B7280', light: '#9CA3AF', dark: '#4B5563', contrastText: '#FFFFFF' },
    error:     { main: '#EF4444', light: '#F87171', dark: '#DC2626' },
    warning:   { main: '#F59E0B', light: '#FBBF24', dark: '#D97706' },
    success:   { main: '#22C55E', light: '#4ADE80', dark: '#16A34A' },
    info:      { main: '#4F8CFF', light: '#7BAAFF', dark: '#3370E0' },
    background: { default: '#F8F9FB', paper: '#FFFFFF' },
    text:       { primary: '#0F172A', secondary: '#6B7280' },
    divider:    '#E5E7EB',
  };
}

export function getTheme(mode = 'light') {
  const palette = buildPalette(mode);
  const isDark = mode === 'dark';

  return createTheme({
    palette,
    shadows: isDark ? darkShadows : lightShadows,
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      h1: { fontWeight: 600, letterSpacing: '-0.02em', fontSize: '2rem' },
      h2: { fontWeight: 600, letterSpacing: '-0.02em', fontSize: '1.5rem' },
      h3: { fontWeight: 600, letterSpacing: '-0.01em', fontSize: '1.25rem' },
      h4: { fontWeight: 600, fontSize: '1.125rem' },
      h5: { fontWeight: 500, fontSize: '1rem' },
      h6: { fontWeight: 500, fontSize: '0.9375rem' },
      subtitle1: { fontWeight: 500, fontSize: '0.9375rem' },
      subtitle2: { fontWeight: 500, fontSize: '0.8125rem' },
      body1: { fontSize: '0.875rem', lineHeight: 1.6 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', color: palette.text.secondary },
      button: { textTransform: 'none', fontWeight: 500, fontSize: '0.875rem' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '*::-webkit-scrollbar': { width: '6px' },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
          '*::-webkit-scrollbar-thumb': {
            background: isDark ? '#2A2F3A' : '#D1D5DB',
            borderRadius: '3px',
          },
        },
      },

      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '7px 16px',
            fontWeight: 500,
            fontSize: '0.8125rem',
            boxShadow: 'none',
            transition: 'background-color 150ms ease',
            '&:hover': { boxShadow: 'none' },
          },
          contained: {
            backgroundColor: palette.primary.main,
            color: palette.primary.contrastText,
            '&:hover': { backgroundColor: palette.primary.dark },
          },
          outlined: {
            borderColor: isDark ? '#2A2F3A' : '#D1D5DB',
            color: palette.text.primary,
            '&:hover': {
              borderColor: isDark ? '#3B4048' : '#9CA3AF',
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
            },
          },
          text: {
            color: palette.text.primary,
            '&:hover': {
              backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
            },
          },
          sizeSmall: { padding: '4px 10px', fontSize: '0.75rem' },
          sizeLarge: { padding: '10px 24px', fontSize: '0.875rem' },
        },
      },

      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: 'background-color 150ms ease',
            color: palette.text.secondary,
            '&:hover': { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' },
          },
        },
      },

      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: `1px solid ${isDark ? '#242933' : '#E5E7EB'}`,
            boxShadow: 'none',
            backgroundColor: isDark ? '#171A20' : '#FFFFFF',
            transition: 'border-color 150ms ease',
            '&:hover': {
              borderColor: isDark ? '#2A2F3A' : '#D1D5DB',
            },
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          elevation0: { boxShadow: 'none' },
          elevation1: { boxShadow: 'none' },
        },
      },

      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              fontSize: '0.875rem',
              transition: 'border-color 150ms ease',
              '& fieldset': {
                borderColor: isDark ? '#2A2F3A' : '#D1D5DB',
              },
              '&:hover fieldset': {
                borderColor: isDark ? '#3B4048' : '#9CA3AF',
              },
              '&.Mui-focused fieldset': {
                borderColor: palette.primary.main,
                borderWidth: 1,
              },
            },
          },
        },
      },

      MuiSelect: {
        styleOverrides: { root: { borderRadius: 8, fontSize: '0.875rem' } },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500,
            fontSize: '0.75rem',
            height: 24,
            '&.MuiChip-colorPrimary': {
              backgroundColor: isDark ? 'rgba(79,140,255,0.15)' : 'rgba(79,140,255,0.08)',
              color: palette.primary.main,
            },
          },
          sizeSmall: { borderRadius: 4, height: 20, fontSize: '0.6875rem' },
        },
      },

      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            fontSize: '0.8125rem',
            minHeight: 40,
            transition: 'color 150ms ease',
            color: palette.text.secondary,
            '&.Mui-selected': { color: palette.text.primary },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { height: 2, borderRadius: 1 },
        },
      },

      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            boxShadow: isDark
              ? '0 8px 32px rgba(0,0,0,0.5)'
              : '0 8px 32px rgba(0,0,0,0.12)',
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: { backgroundColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.4)' },
        },
      },

      MuiSnackbar: {
        styleOverrides: {
          root: { '& .MuiSnackbarContent-root': { borderRadius: 8 } },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 8, fontWeight: 500, fontSize: '0.8125rem' },
          filled: { color: '#fff' },
        },
      },

      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            borderRadius: 6,
            fontSize: '0.75rem',
            fontWeight: 500,
            backgroundColor: isDark ? '#1F2937' : '#111827',
          },
        },
      },

      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 8,
            border: `1px solid ${isDark ? '#242933' : '#E5E7EB'}`,
            boxShadow: isDark
              ? '0 4px 16px rgba(0,0,0,0.4)'
              : '0 4px 16px rgba(0,0,0,0.08)',
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            margin: '2px 4px',
            padding: '6px 10px',
            fontWeight: 400,
            fontSize: '0.8125rem',
            transition: 'background-color 100ms ease',
          },
        },
      },

      MuiListItemButton: {
        styleOverrides: {
          root: { borderRadius: 8, transition: 'background-color 100ms ease' },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: { borderColor: isDark ? '#242933' : '#E5E7EB' },
        },
      },

      MuiSwitch: {
        styleOverrides: {
          root: {
            '& .MuiSwitch-switchBase.Mui-checked': {
              color: '#fff',
              '& + .MuiSwitch-track': {
                backgroundColor: palette.primary.main,
                opacity: 1,
              },
            },
          },
        },
      },

      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${isDark ? '#242933' : '#F3F4F6'}`,
            padding: '10px 12px',
            fontSize: '0.8125rem',
          },
          head: {
            fontWeight: 500,
            color: palette.text.secondary,
            backgroundColor: isDark ? '#13151A' : '#F9FAFB',
          },
        },
      },

      MuiAppBar: {
        styleOverrides: {
          root: { backgroundImage: 'none', boxShadow: 'none' },
        },
      },

      MuiDrawer: {
        styleOverrides: { paper: { border: 'none' } },
      },

      MuiSkeleton: {
        styleOverrides: { root: { borderRadius: 6 } },
      },
    },
  });
}

const theme = getTheme('light');
export default theme;
