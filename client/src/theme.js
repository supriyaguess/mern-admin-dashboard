// Design tokens. One teal accent on neutral surfaces; colour elsewhere is
// reserved for status (paid / pending / refunded, up / down).
const light = {
  bg: "#FAFAF9",
  surface: "#FFFFFF",
  sidebar: "#F5F5F4",
  border: "#E7E5E4",
  text: "#1C1917",
  muted: "#78716C",
  accent: "#0F766E",
  accentSoft: "#D9F5EF",
  onAccent: "#FFFFFF",
  // the assistant gets its own colour so it stands apart from the UI accent
  ai: "#6D4AFF",
  aiSoft: "#EEE9FF",
  hover: "#F5F5F4",
  success: "#15803D",
  successBg: "#DCFCE7",
  warning: "#B45309",
  warningBg: "#FEF3C7",
  danger: "#B91C1C",
  dangerBg: "#FEE2E2",
};

const dark = {
  bg: "#0E0F11",
  surface: "#17181B",
  sidebar: "#121316",
  border: "#26282C",
  text: "#ECECEC",
  muted: "#8B8E94",
  accent: "#2DD4BF",
  accentSoft: "#10302D",
  onAccent: "#0E0F11",
  ai: "#8B7CFF",
  aiSoft: "#24204A",
  hover: "#1E2024",
  success: "#4ADE80",
  successBg: "#14281B",
  warning: "#FBBF24",
  warningBg: "#2A2110",
  danger: "#F87171",
  dangerBg: "#2D1616",
};

export const getTokens = (mode) => (mode === "dark" ? dark : light);

const FONT = ["Inter", "-apple-system", "sans-serif"].join(",");

export const themeSettings = (mode) => {
  const t = getTokens(mode);

  return {
    // custom tokens, available as theme.tokens in components
    tokens: t,
    palette: {
      mode,
      primary: { main: t.accent, contrastText: t.onAccent },
      secondary: { main: t.muted },
      success: { main: t.success },
      warning: { main: t.warning },
      error: { main: t.danger },
      background: { default: t.bg, paper: t.surface },
      text: { primary: t.text, secondary: t.muted },
      divider: t.border,
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: FONT,
      fontSize: 14,
      h1: { fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" },
      h2: { fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" },
      h3: { fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" },
      h4: { fontSize: 16, fontWeight: 600 },
      h5: { fontSize: 14, fontWeight: 600 },
      h6: { fontSize: 13, fontWeight: 500 },
      body1: { fontSize: 14 },
      body2: { fontSize: 13 },
      caption: { fontSize: 12 },
      button: { textTransform: "none", fontWeight: 500, fontSize: 13 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { fontVariantNumeric: "tabular-nums" },
          "*:focus-visible": { outline: `2px solid ${t.accent}`, outlineOffset: 2 },
          "*::-webkit-scrollbar": { width: 8, height: 8 },
          "*::-webkit-scrollbar-thumb": { background: t.border, borderRadius: 8 },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: "none" } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, padding: "6px 14px" },
          outlined: { borderColor: t.border, color: t.text, "&:hover": { borderColor: t.muted, background: t.hover } },
          text: { color: t.text, "&:hover": { background: t.hover } },
        },
      },
      MuiIconButton: { styleOverrides: { root: { color: t.muted, "&:hover": { background: t.hover } } } },
      MuiTextField: { defaultProps: { size: "small" } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            background: t.surface,
            "& fieldset": { borderColor: t.border },
            "&:hover fieldset": { borderColor: t.muted },
          },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 500, fontSize: 12 } } },
      MuiDialog: {
        styleOverrides: { paper: { border: `1px solid ${t.border}`, borderRadius: 12 } },
      },
      MuiDrawer: { styleOverrides: { paper: { backgroundImage: "none" } } },
      MuiMenu: { styleOverrides: { paper: { border: `1px solid ${t.border}`, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" } } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { background: t.text, color: t.bg, fontSize: 12, borderRadius: 6 },
        },
      },
      MuiTabs: { styleOverrides: { indicator: { height: 2 } } },
      MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 500, minHeight: 40 } } },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            border: 0,
            color: t.muted,
            padding: "4px 12px",
            fontSize: 12.5,
            "&.Mui-selected": { background: t.accent, color: t.onAccent, fontWeight: 500 },
            "&.Mui-selected:hover": { background: t.accent },
          },
        },
      },
    },
  };
};
