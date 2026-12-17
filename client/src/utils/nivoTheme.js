// Shared Nivo theme so every chart follows the app's light/dark tokens
export const getNivoTheme = (tokens) => ({
  background: "transparent",
  text: { fill: tokens.muted, fontSize: 12 },
  axis: {
    domain: { line: { stroke: "transparent" } },
    ticks: { line: { stroke: "transparent" }, text: { fill: tokens.muted, fontSize: 11 } },
    legend: { text: { fill: tokens.muted, fontSize: 12 } },
  },
  grid: { line: { stroke: tokens.border, strokeWidth: 1 } },
  legends: { text: { fill: tokens.muted } },
  tooltip: { container: { background: tokens.surface, color: tokens.text, border: `1px solid ${tokens.border}`, borderRadius: 8, fontSize: 12 } },
});

// one hue for the series, stepped from strong to soft
export const categoryColors = (tokens) => [tokens.accent, `${tokens.accent}B3`, `${tokens.accent}80`, `${tokens.accent}4D`];
