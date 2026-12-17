import React, { useMemo, useState } from "react";
import { Alert, Box, Tab, Tabs, TextField, ToggleButton, ToggleButtonGroup, Typography, Skeleton, useTheme } from "@mui/material";
import { ResponsivePie } from "@nivo/pie";
import { useGetSalesQuery } from "state/api";
import PageHeader from "components/PageHeader";
import Panel from "components/Panel";
import StatCard from "components/StatCard";
import RevenueChart, { monthOnly } from "components/RevenueChart";
import { getNivoTheme } from "utils/nivoTheme";
import { capitalize, formatCompact, formatCurrencyCompact, formatCurrencyWhole, formatDate, formatNumber } from "utils/format";

const METRICS = {
  sales: { label: "Revenue", format: formatCurrencyWhole, axis: formatCurrencyCompact },
  units: { label: "Units", format: formatNumber, axis: formatCompact },
};

const MetricToggle = ({ value, onChange }) => (
  <ToggleButtonGroup exclusive size="small" value={value} onChange={(_, v) => v && onChange(v)} aria-label="Metric">
    {Object.entries(METRICS).map(([key, { label }]) => (
      <ToggleButton key={key} value={key}>{label}</ToggleButton>
    ))}
  </ToggleButtonGroup>
);

const OverviewTab = ({ data }) => {
  const [metric, setMetric] = useState("sales");
  const m = METRICS[metric];

  return (
    <Panel title="Monthly trend" caption={`Year to date ${data.year}`} action={<MetricToggle value={metric} onChange={setMetric} />}>
      <RevenueChart
        current={data.monthly}
        valueKey={metric}
        valueFormat={m.format}
        axisFormat={m.axis}
        formatX={monthOnly}
        formatTooltipX={(d) => `${monthOnly(d)} ${data.year}`}
      />
    </Panel>
  );
};

const DailyTab = ({ data }) => {
  const { tokens } = useTheme();
  const days = data.daily;
  const first = days[0].date;
  const last = days[days.length - 1].date;
  const [from, setFrom] = useState(days[Math.max(0, days.length - 30)].date);
  const [to, setTo] = useState(last);
  const [metric, setMetric] = useState("sales");
  const m = METRICS[metric];

  const rows = days.filter((d) => d.date >= from && d.date <= to);
  const total = rows.reduce((sum, r) => sum + r[metric], 0);
  const invalid = from > to;

  return (
    <Panel
      title="Daily"
      caption={`Data available ${formatDate(first)} – ${formatDate(last)}`}
      action={
        <Box display="flex" gap={1.5} alignItems="center" flexWrap="wrap">
          <TextField type="date" label="From" value={from} onChange={(e) => setFrom(e.target.value)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: first, max: last } }} />
          <TextField type="date" label="To" value={to} onChange={(e) => setTo(e.target.value)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: first, max: last } }} />
          <MetricToggle value={metric} onChange={setMetric} />
        </Box>
      }
    >
      {invalid || rows.length === 0 ? (
        <Typography variant="body2" sx={{ color: tokens.muted, py: 6, textAlign: "center" }}>
          {invalid ? "The start date must be before the end date." : "No data in this range."}
        </Typography>
      ) : (
        <>
          <Typography variant="body2" sx={{ color: tokens.muted, mb: 1 }}>
            {m.label} in range: <b style={{ color: tokens.text }}>{m.format(total)}</b> across {rows.length} days
          </Typography>
          <RevenueChart current={rows} valueKey={metric} valueFormat={m.format} axisFormat={m.axis} />
        </>
      )}
    </Panel>
  );
};

const CategoriesTab = ({ data }) => {
  const { tokens } = useTheme();
  const nivoTheme = useMemo(() => getNivoTheme(tokens), [tokens]);
  const total = data.categories.reduce((sum, c) => sum + c.value, 0) || 1;
  const rows = [...data.categories]
    .sort((a, b) => b.value - a.value)
    .map((c) => ({ id: capitalize(c.name), label: capitalize(c.name), value: Math.round((c.value / total) * 1000) / 10 }));
  const shades = [tokens.accent, `${tokens.accent}CC`, `${tokens.accent}99`, `${tokens.accent}66`, `${tokens.accent}40`];

  return (
    <Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }} gap={2}>
      <Panel title="Sales by category" caption={`Share of sales · full year ${data.year}`}>
        <Box height={300}>
          <ResponsivePie
            data={rows}
            theme={nivoTheme}
            colors={shades}
            innerRadius={0.62}
            padAngle={1.5}
            cornerRadius={3}
            margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
            enableArcLabels={false}
            enableArcLinkLabels={false}
            valueFormat={(v) => `${v}%`}
          />
        </Box>
      </Panel>
      <Panel title="Breakdown" caption="Share of full-year sales">
        <Box display="grid" gap={1.75} pt={1}>
          {rows.map((r, i) => (
            <Box key={r.id} display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center" gap={1.25}>
                <Box sx={{ width: 10, height: 10, borderRadius: "3px", background: shades[i] }} />
                <Typography variant="body2">{r.label}</Typography>
              </Box>
              <Typography variant="body2" sx={{ color: tokens.muted }}>{r.value}%</Typography>
            </Box>
          ))}
        </Box>
      </Panel>
    </Box>
  );
};

const TABS = ["Overview", "Daily", "Categories"];

const Sales = () => {
  const { data, isLoading: loading, isError } = useGetSalesQuery();
  const isLoading = loading;
  const [tab, setTab] = useState(0);

  return (
    <>
      <PageHeader title="Sales" subtitle={data ? `Revenue and units for ${data.year}` : "Revenue and units"} />

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }} gap={2} mb={2.5}>
        <StatCard label="Yearly revenue" loading={isLoading} value={data && formatCurrencyWhole(data.totals.revenue)} note={data && `Full year ${data.year}`} />
        <StatCard label="Orders" loading={isLoading} value={data && formatNumber(data.totals.orders)} note={data && `Full year ${data.year}`} />
        <StatCard label="Average order value" loading={isLoading} value={data && formatCurrencyWhole(data.totals.aov)} note="Paid orders only" />
        <StatCard label="Units sold" loading={isLoading} value={data && formatNumber(data.totals.units)} note={data && `Full year ${data.year}`} />
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, minHeight: 40 }}>
        {TABS.map((label) => <Tab key={label} label={label} />)}
      </Tabs>

      {isError ? <Alert severity="error">Couldn't load sales data.</Alert> : !data ? <Skeleton variant="rounded" height={360} /> : tab === 0 ? <OverviewTab data={data} /> : tab === 1 ? <DailyTab data={data} /> : <CategoriesTab data={data} />}
    </>
  );
};

export default Sales;
