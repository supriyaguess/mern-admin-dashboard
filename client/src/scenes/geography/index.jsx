import React, { useMemo, useState } from "react";
import { Alert, Box, Skeleton, ToggleButton, ToggleButtonGroup, Typography, useTheme } from "@mui/material";
import { ResponsiveChoropleth } from "@nivo/geo";
import { useGetGeographyQuery } from "state/api";
import { geoData } from "state/geoData";
import PageHeader from "components/PageHeader";
import Panel from "components/Panel";
import { getNivoTheme } from "utils/nivoTheme";
import { formatCurrencyCompact, formatNumber } from "utils/format";

// light-to-strong ramp of the accent colour
const RAMP = ["33", "55", "80", "B3", "FF"];

const METRICS = {
  customers: { label: "Customers", format: formatNumber, caption: "Registered customers per country" },
  orders: { label: "Orders", format: formatNumber, caption: "Paid orders per country" },
  revenue: { label: "Revenue", format: formatCurrencyCompact, caption: "Paid revenue per country" },
};

const Geography = () => {
  const [metric, setMetric] = useState("customers");
  const m = METRICS[metric];
  const { tokens } = useTheme();
  const { data, isLoading: loading, isError } = useGetGeographyQuery();
  const isLoading = loading || !data;
  const nivoTheme = useMemo(() => getNivoTheme(tokens), [tokens]);

  const rows = useMemo(() => (data || []).map((d) => ({ id: d.id, value: d[metric] })).filter((d) => d.value > 0), [data, metric]);
  const max = Math.max(...rows.map((d) => d.value), 1);
  const total = rows.reduce((sum, d) => sum + d.value, 0);
  const top = [...rows].sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <>
      <PageHeader title="Geography" subtitle={data ? `${m.caption} · ${rows.length} countries` : "Where your customers are"}
        actions={
          <ToggleButtonGroup exclusive size="small" value={metric} onChange={(_, v) => v && setMetric(v)} aria-label="Map metric">
            {Object.entries(METRICS).map(([key, { label }]) => (
              <ToggleButton key={key} value={key}>{label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        }
      />

      {isError && <Alert severity="error" sx={{ mb: 2 }}>Couldn't load geography data.</Alert>}

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "3fr 1fr" }} gap={2}>
        <Panel title={`${m.label} by country`} caption="Stronger colour means a higher value" padded={false}>
          <Box height={{ xs: 320, md: 480 }}>
            {isLoading ? (
              <Skeleton variant="rounded" height="100%" />
            ) : (
              <ResponsiveChoropleth
                data={rows}
                theme={nivoTheme}
                features={geoData.features}
                colors={RAMP.map((alpha) => `${tokens.accent}${alpha}`)}
                domain={[0, max]}
                unknownColor={tokens.border}
                label="properties.name"
                valueFormat=",.0f"
                projectionScale={125}
                projectionTranslation={[0.5, 0.58]}
                projectionRotation={[0, 0, 0]}
                borderWidth={0.6}
                borderColor={tokens.surface}
              />
            )}
          </Box>
        </Panel>

        <Panel title="Top countries">
          {isLoading ? (
            <Skeleton variant="rounded" height={160} />
          ) : (
            <Box display="grid" gap={1.5}>
              {top.map((d) => (
                <Box key={d.id} display="flex" justifyContent="space-between">
                  <Typography variant="body2">{geoData.features.find((f) => f.id === d.id)?.properties.name || d.id}</Typography>
                  <Typography variant="body2" sx={{ color: tokens.muted }}>{m.format(d.value)}{total ? ` · ${Math.round((d.value / total) * 100)}%` : ""}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Panel>
      </Box>
    </>
  );
};

export default Geography;
