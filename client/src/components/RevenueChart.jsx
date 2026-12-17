import React, { useMemo } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { ResponsiveLine } from "@nivo/line";
import { getNivoTheme } from "utils/nivoTheme";
import { formatCurrencyCompact, formatCurrencyWhole, formatDate } from "utils/format";

// Line chart for the selected period, with the previous period as a dashed line when one exists.
// `current` / `previous` are [{ date, sales }]; previous points are matched to current ones by position.
const monthOnly = (value) => formatDate(value, false).split(" ").pop();

const RevenueChart = ({
  current,
  previous,
  height = 300,
  valueKey = "sales",
  valueFormat = formatCurrencyWhole,
  axisFormat = formatCurrencyCompact,
  formatX = (date) => formatDate(date, false),
  formatTooltipX = formatDate,
}) => {
  const { tokens } = useTheme();
  const nivoTheme = useMemo(() => getNivoTheme(tokens), [tokens]);

  const dates = current.map((p) => p.date);
  const data = [
    ...(previous
      ? [{ id: "Previous period", color: tokens.muted, data: previous.map((p, i) => ({ x: dates[i], y: p[valueKey] })) }]
      : []),
    { id: "Selected period", color: tokens.accent, data: current.map((p) => ({ x: p.date, y: p[valueKey] })) },
  ];

  const tickEvery = Math.max(1, Math.ceil(dates.length / 8));

  const Tooltip = ({ point }) => {
    const i = dates.indexOf(point.data.x);
    return (
      <Box sx={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: 2, p: 1.25, minWidth: 170 }}>
        <Typography sx={{ fontSize: 12, fontWeight: 500, mb: 0.5 }}>{formatTooltipX(dates[i])}</Typography>
        <Row color={tokens.accent} label="Selected" value={valueFormat(current[i][valueKey])} />
        {previous && previous[i] && (
          <Row color={tokens.muted} label={formatTooltipX(previous[i].date)} value={valueFormat(previous[i][valueKey])} />
        )}
      </Box>
    );
  };

  return (
    <Box height={height}>
      <ResponsiveLine
        data={data}
        theme={nivoTheme}
        colors={(serie) => serie.color}
        margin={{ top: 12, right: 12, bottom: 28, left: 52 }}
        xScale={{ type: "point" }}
        yScale={{ type: "linear", min: 0, max: "auto" }}
        curve="monotoneX"
        enableGridX={false}
        enablePoints={false}
        useMesh
        lineWidth={2}
        axisLeft={{ tickSize: 0, tickPadding: 8, tickValues: 5, format: axisFormat }}
        axisBottom={{
          tickSize: 0,
          tickPadding: 8,
          format: (value) => (dates.indexOf(value) % tickEvery === 0 ? formatX(value) : ""),
        }}
        tooltip={Tooltip}
        layers={["grid", "axes", SeriesLayer, "crosshair", "mesh"]}
      />
    </Box>
  );
};

// current period: solid line with a soft fill; previous period: thin dashed line
const SeriesLayer = ({ series, lineGenerator, areaGenerator }) => (
  <g>
    {[...series].reverse().map(({ id, color, data }) => {
      const points = data.map((d) => d.position);
      const isPrevious = id === "Previous period";
      return (
        <g key={id}>
          {!isPrevious && <path d={areaGenerator(points)} fill={color} fillOpacity={0.1} />}
          <path
            d={lineGenerator(points)}
            fill="none"
            stroke={color}
            strokeWidth={isPrevious ? 1.5 : 2}
            strokeDasharray={isPrevious ? "4 4" : undefined}
            opacity={isPrevious ? 0.8 : 1}
          />
        </g>
      );
    })}
  </g>
);

const Row = ({ color, label, value }) => (
  <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} sx={{ fontSize: 12 }}>
    <Box display="flex" alignItems="center" gap={0.75}>
      <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
      {label}
    </Box>
    <b>{value}</b>
  </Box>
);

export { monthOnly };
export default RevenueChart;
