import { createTheme, alpha } from '@mui/material/styles';

// ─────────────────────────────────────────────────────────────────────────────
// Design tokens: one source for colour, radius, type and motion.
// Components should use theme values (or these tokens) instead of raw hex codes.
//
// Direction: AI Collective's finance desk. Exact, accountable, a little warm.
// Surfaces are a quiet graphite ramp; the one accent is the AiC magenta from the
// company logo, used for the selection, what needs your attention and key figures.
// Redesigned with the unslop skill by Damir Sokolovsky (@heydamir), CC BY 4.0.
// ─────────────────────────────────────────────────────────────────────────────
export const tokens = {
  bgDeep: '#0F0F10',        // sidebar
  bg: '#141415',            // app canvas
  surface: '#19191B',       // cards
  surfaceRaised: '#232325', // menus, dialogs, active rows, inputs
  surfaceSunken: '#121213', // wells
  border: 'rgba(237,237,237,0.08)',
  borderStrong: 'rgba(237,237,237,0.14)',
  text: '#EDEDED',
  textMuted: '#A1A1A6',     // secondary text
  textSubtle: '#85858B',    // meta, captions, icons
  accent: '#F860C0',        // AiC magenta
  accentSoft: '#F860C0',
  accentInk: '#1F0A17',     // text on the accent
  paper: '#F7F4EE',         // the invoice slip
  paperInk: '#1F1B16',
  paperMuted: '#5E554A',
  radius: { sm: 8, md: 8, lg: 12, xl: 16 },
  font: '"Geist", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  focusRing: '0 0 0 2px #141415, 0 0 0 4px rgba(248,96,192,0.6)',
};

const t = (props, ms = 150) => props.map(p => `${p} ${ms}ms ${tokens.ease}`).join(', ');
export const transition = t;

// Semantic tones for status chips and alerts. Each carries meaning; the chip itself stays
// neutral and the tone shows as a small dot and the text colour.
export const tones = {
  neutral: { fg: '#A1A1A6', dot: '#85858B', bg: 'rgba(237,237,237,0.05)', border: 'rgba(237,237,237,0.10)' },
  accent:  { fg: '#F860C0', dot: '#F860C0', bg: 'rgba(248,96,192,0.08)', border: 'rgba(248,96,192,0.24)' },
  violet:  { fg: '#A1A1A6', dot: '#85858B', bg: 'rgba(237,237,237,0.05)', border: 'rgba(237,237,237,0.10)' },
  info:    { fg: '#A9B8C9', dot: '#8DA2B8', bg: 'rgba(237,237,237,0.05)', border: 'rgba(237,237,237,0.10)' },
  success: { fg: '#4CC38A', dot: '#4CC38A', bg: 'rgba(76,195,138,0.08)', border: 'rgba(76,195,138,0.22)' },
  warning: { fg: '#D9A441', dot: '#D9A441', bg: 'rgba(217,164,65,0.08)', border: 'rgba(217,164,65,0.22)' },
  danger:  { fg: '#E5484D', dot: '#E5484D', bg: 'rgba(229,72,77,0.08)', border: 'rgba(229,72,77,0.24)' },
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    // Primary actions are an off-white from the ramp with dark text; the magenta lives in smaller places
    primary: { main: '#EDEDED', light: '#FFFFFF', dark: '#D4D4D6', contrastText: '#141415' },
    secondary: { main: tokens.accent, light: '#FA8BD1', dark: '#D94FA6', contrastText: tokens.accentInk },
    success: { main: '#4CC38A', light: '#6FD3A2', dark: '#35A673', contrastText: '#0C1F15' },
    warning: { main: '#D9A441', light: '#E3B866', dark: '#B9862A', contrastText: '#1F1606' },
    error: { main: '#E5484D', light: '#EC6E72', dark: '#C93A3F', contrastText: '#FFFFFF' },
    info: { main: '#8DA2B8', light: '#A9B8C9', dark: '#6F859C', contrastText: '#0E141A' },
    background: { default: tokens.bg, paper: tokens.surface },
    text: { primary: tokens.text, secondary: tokens.textMuted, disabled: tokens.textSubtle },
    divider: tokens.border,
    action: {
      hover: 'rgba(237,237,237,0.04)',
      selected: 'rgba(237,237,237,0.07)',
      focus: 'rgba(237,237,237,0.10)',
      disabledBackground: 'rgba(237,237,237,0.06)',
      disabled: 'rgba(237,237,237,0.32)',
    },
  },
  shape: { borderRadius: tokens.radius.md },
  typography: {
    fontFamily: tokens.font,
    fontSize: 14,
    fontWeightBold: 600,
    h1: { fontWeight: 500, letterSpacing: '-0.02em' },
    h2: { fontWeight: 500, letterSpacing: '-0.02em' },
    h3: { fontWeight: 500, letterSpacing: '-0.02em', fontSize: '2.5rem', lineHeight: 1.1 },
    h4: { fontWeight: 500, letterSpacing: '-0.01em', fontSize: '1.75rem', lineHeight: 1.15 },
    h5: { fontWeight: 500, letterSpacing: 0, fontSize: '1.25rem', lineHeight: 1.3 },
    h6: { fontWeight: 500, letterSpacing: 0, fontSize: '1rem', lineHeight: 1.4 },
    subtitle1: { fontWeight: 500, letterSpacing: 0 },
    subtitle2: { fontWeight: 500, letterSpacing: 0, fontSize: '0.875rem' },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.5 },
    caption: { fontSize: '0.8125rem', lineHeight: 1.45, letterSpacing: 0 },
    // Group labels: sentence case, never uppercase with wide tracking
    overline: { fontSize: '0.75rem', fontWeight: 500, letterSpacing: 0, lineHeight: 1.4, textTransform: 'none' },
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: 0 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':root': { colorScheme: 'dark' },
        html: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale', textRendering: 'optimizeLegibility' },
        body: { backgroundColor: tokens.bg, fontFeatureSettings: '"tnum"' },
        '::selection': { background: 'rgba(248,96,192,0.32)' },
        '*': { scrollbarWidth: 'thin', scrollbarColor: 'rgba(237,237,237,0.14) transparent' },
        '*::-webkit-scrollbar': { width: 10, height: 10 },
        '*::-webkit-scrollbar-thumb': { background: 'rgba(237,237,237,0.12)', borderRadius: 8, border: '2px solid transparent', backgroundClip: 'content-box' },
        '*::-webkit-scrollbar-thumb:hover': { background: 'rgba(237,237,237,0.22)', backgroundClip: 'content-box' },
        'code, kbd, .mono': { fontFamily: tokens.mono },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.border}` },
      },
    },
    MuiCard: { defaultProps: { elevation: 0 } },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.md,
          padding: '8px 16px',
          minHeight: 36,
          transition: t(['background-color', 'border-color', 'color', 'transform']),
          '&:active': { transform: 'scale(0.98)' },
          '&.Mui-focusVisible': { boxShadow: tokens.focusRing },
        },
        sizeSmall: { padding: '4px 12px', minHeight: 32, fontSize: '0.8125rem' },
        sizeLarge: { padding: '12px 20px', minHeight: 44, fontSize: '0.9375rem' },
        containedPrimary: {
          backgroundColor: '#EDEDED', color: '#141415',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)',
          '&:hover': { backgroundColor: '#FFFFFF' },
        },
        containedSecondary: { '&:hover': { backgroundColor: '#FA75CA' } },
        outlined: {
          borderColor: tokens.borderStrong,
          color: tokens.text,
          '&:hover': { borderColor: 'rgba(237,237,237,0.24)', backgroundColor: 'rgba(237,237,237,0.04)' },
        },
        outlinedError: { color: '#EC6E72', borderColor: 'rgba(229,72,77,0.36)', '&:hover': { borderColor: '#E5484D', backgroundColor: 'rgba(229,72,77,0.08)' } },
        outlinedSuccess: { color: '#4CC38A', borderColor: 'rgba(76,195,138,0.36)', '&:hover': { borderColor: '#4CC38A', backgroundColor: 'rgba(76,195,138,0.08)' } },
        outlinedWarning: { color: '#D9A441', borderColor: 'rgba(217,164,65,0.36)', '&:hover': { borderColor: '#D9A441', backgroundColor: 'rgba(217,164,65,0.08)' } },
        outlinedPrimary: { color: tokens.text, borderColor: tokens.borderStrong, '&:hover': { borderColor: 'rgba(237,237,237,0.24)', backgroundColor: 'rgba(237,237,237,0.04)' } },
        textPrimary: { color: tokens.text },
        text: { '&:hover': { backgroundColor: 'rgba(237,237,237,0.05)' } },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.sm,
          transition: t(['background-color', 'color']),
          '&:hover': { backgroundColor: 'rgba(237,237,237,0.06)' },
          '&.Mui-focusVisible': { boxShadow: tokens.focusRing },
        },
      },
    },
    MuiLink: { styleOverrides: { root: { color: tokens.text, textDecorationColor: 'rgba(237,237,237,0.32)', '&:hover': { textDecorationColor: tokens.text } } } },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: tokens.textMuted, '&.Mui-focused': { color: tokens.text } },
        asterisk: { color: tokens.textSubtle },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.md,
          backgroundColor: 'rgba(237,237,237,0.03)',
          transition: t(['background-color', 'box-shadow']),
          '& .MuiOutlinedInput-notchedOutline': { borderColor: tokens.borderStrong, transition: t(['border-color']) },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(237,237,237,0.24)' },
          '&.Mui-focused': { backgroundColor: 'rgba(237,237,237,0.04)' },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(237,237,237,0.56)', borderWidth: 1 },
          '&.Mui-disabled': { backgroundColor: 'rgba(237,237,237,0.015)' },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(229,72,77,0.6)' },
        },
        input: { '&::placeholder': { color: tokens.textSubtle, opacity: 1 } },
      },
    },
    MuiFormHelperText: { styleOverrides: { root: { marginLeft: 0, marginTop: 4, color: tokens.textSubtle } } },
    MuiTextField: { defaultProps: { variant: 'outlined' } },
    MuiSelect: { defaultProps: { MenuProps: { PaperProps: { sx: { mt: 0.5 } } } } },
    MuiMenu: {
      styleOverrides: {
        paper: { backgroundColor: tokens.surfaceRaised, border: `1px solid ${tokens.borderStrong}`, boxShadow: '0 16px 40px -12px rgba(0,0,0,0.6)' },
        list: { padding: 4 },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontSize: '0.875rem',
          minHeight: 36,
          '&.Mui-selected': { backgroundColor: 'rgba(237,237,237,0.08)' },
          '&.Mui-selected:hover': { backgroundColor: 'rgba(237,237,237,0.12)' },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: { backgroundColor: tokens.surfaceRaised, border: `1px solid ${tokens.borderStrong}`, boxShadow: '0 16px 40px -12px rgba(0,0,0,0.6)', marginTop: 4 },
        listbox: { padding: 4, '& .MuiAutocomplete-option': { borderRadius: 6, fontSize: '0.875rem' } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500, letterSpacing: 0 },
        sizeSmall: { height: 24, fontSize: '0.75rem' },
        outlined: { borderColor: tokens.borderStrong },
        label: { paddingLeft: 8, paddingRight: 8 },
        icon: { marginLeft: 8 },
      },
    },
    MuiBadge: { styleOverrides: { badge: { fontFamily: tokens.mono, fontWeight: 500 } } },
    MuiTableContainer: { styleOverrides: { root: { borderRadius: tokens.radius.lg } } },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: `1px solid ${tokens.border}`, padding: '12px 16px', fontSize: '0.875rem' },
        head: {
          color: tokens.textSubtle,
          fontSize: '0.75rem',
          fontWeight: 500,
          letterSpacing: 0,
          textTransform: 'none',
          backgroundColor: 'transparent',
          paddingTop: 12,
          paddingBottom: 12,
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: t(['background-color'], 120),
          '&:last-child td': { borderBottom: 0 },
          '&.MuiTableRow-hover:hover': { backgroundColor: 'rgba(237,237,237,0.03)' },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: 'rgba(237,237,237,0.06)' },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: tokens.surface,
          border: `1px solid ${tokens.borderStrong}`,
          borderRadius: tokens.radius.xl,
          boxShadow: '0 32px 80px -20px rgba(0,0,0,0.75)',
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: { root: { '&:not(.MuiBackdrop-invisible)': { backgroundColor: 'rgba(8,8,9,0.72)' } } },
    },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.0625rem', fontWeight: 500, letterSpacing: 0, padding: '20px 24px 12px' } } },
    MuiDialogContent: { styleOverrides: { root: { padding: '8px 24px 20px' } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '16px 24px 20px', gap: 8, borderTop: `1px solid ${tokens.border}` } } },
    MuiDrawer: { styleOverrides: { paper: { backgroundColor: tokens.surface, backgroundImage: 'none', borderColor: tokens.border } } },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: tokens.radius.md, border: '1px solid', fontSize: '0.875rem', alignItems: 'flex-start', color: tokens.text },
        standardSuccess: { backgroundColor: tones.success.bg, borderColor: tones.success.border, '& .MuiAlert-icon': { color: tones.success.fg } },
        standardError: { backgroundColor: tones.danger.bg, borderColor: tones.danger.border, '& .MuiAlert-icon': { color: tones.danger.fg } },
        standardWarning: { backgroundColor: tones.warning.bg, borderColor: tones.warning.border, '& .MuiAlert-icon': { color: tones.warning.fg } },
        standardInfo: { backgroundColor: 'rgba(237,237,237,0.04)', borderColor: tokens.borderStrong, '& .MuiAlert-icon': { color: tokens.textMuted } },
        message: { paddingTop: 8 },
        icon: { paddingTop: 8 },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: { backgroundColor: tokens.surfaceRaised, border: `1px solid ${tokens.borderStrong}`, color: tokens.text, fontSize: '0.75rem', fontWeight: 400, padding: '4px 8px', borderRadius: 6 },
        arrow: { color: tokens.surfaceRaised },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: tokens.border } } },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 40 },
        indicator: { height: 2, borderRadius: 2, backgroundColor: tokens.accent },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 40, textTransform: 'none', fontWeight: 500, fontSize: '0.875rem', color: tokens.textMuted, padding: '8px 12px', minWidth: 0,
          transition: t(['color']),
          '&.Mui-selected': { color: tokens.text },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: { '&.Mui-checked + .MuiSwitch-track': { opacity: 1 } },
        track: { backgroundColor: 'rgba(237,237,237,0.18)', opacity: 1 },
      },
    },
    MuiCheckbox: { styleOverrides: { root: { color: tokens.textSubtle, '&.Mui-checked': { color: tokens.text } } } },
    MuiRadio: { styleOverrides: { root: { color: tokens.textSubtle, '&.Mui-checked': { color: tokens.text } } } },
    MuiStepIcon: {
      styleOverrides: {
        root: { color: 'rgba(237,237,237,0.12)', '&.Mui-active': { color: tokens.text }, '&.Mui-completed': { color: tones.success.fg } },
        text: { fontWeight: 500, fill: tokens.bg },
      },
    },
    MuiStepConnector: { styleOverrides: { line: { borderColor: tokens.borderStrong } } },
    MuiAvatar: { styleOverrides: { root: { fontWeight: 500, fontSize: '0.8125rem' } } },
    MuiLinearProgress: {
      styleOverrides: { root: { borderRadius: 4, height: 4, backgroundColor: 'rgba(237,237,237,0.08)' }, bar: { borderRadius: 4 } },
    },
    MuiCircularProgress: { defaultProps: { color: 'inherit' } },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: 'rgba(237,237,237,0.06)' } } },
    MuiListItemButton: {
      styleOverrides: { root: { borderRadius: tokens.radius.sm, transition: t(['background-color', 'color']), '&.Mui-focusVisible': { boxShadow: tokens.focusRing } } },
    },
    MuiAppBar: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiToggleButtonGroup: { styleOverrides: { root: { gap: 0 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', borderColor: tokens.borderStrong, color: tokens.textMuted, fontWeight: 500, fontSize: '0.8125rem', padding: '6px 12px',
          transition: t(['background-color', 'color']),
          '&:hover': { backgroundColor: 'rgba(237,237,237,0.04)' },
          '&.Mui-selected': { color: tokens.text, backgroundColor: 'rgba(237,237,237,0.10)', '&:hover': { backgroundColor: 'rgba(237,237,237,0.14)' } },
          '&.Mui-focusVisible': { boxShadow: tokens.focusRing },
        },
      },
    },
  },
});

export { alpha };
export default theme;
