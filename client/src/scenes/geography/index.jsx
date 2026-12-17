import React, { useMemo } from "react";
import { Alert, Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ResponsiveChoropleth } from "@nivo/geo";
import { useGetGeographyQuery } from "state/api";
import { geoData } from "state/geoData";
import PageHeader from "components/PageHeader";
import Panel from "components/Panel";
import { getNivoTheme } from "utils/nivoTheme";

// light-to-strong ramp of the accent colour
const RAMP = ["33", "55", "80", "B3", "FF"];

const Geography = () => {
  const { tokens } = useTheme();
  const { data, isLoading: loading, isError } = useGetGeographyQuery();
  const isLoading = loading || !data;
  const nivoTheme = useMemo(() => getNivoTheme(tokens), [tokens]);

  const max = Math.max(...(data || []).map((d) => d.value), 1);
  const total = (data || []).reduce((sum, d) => sum + d.value, 0);
  const top = [...(data || [])].sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <>
      <PageHeader title="Geography" subtitle={data ? `${total} customers across ${data.length} countries` : "Where your customers are"} />

      {isError && <Alert severity="error" sx={{ mb: 2 }}>Couldn't load geography data.</Alert>}

      <Box display="grid" gridTemplateColumns={{ xs: "1fr", lg: "3fr 1fr" }} gap={2}>
        <Panel title="Customers by country" caption="Stronger colour means more customers" padded={false}>
          <Box height={{ xs: 320, md: 480 }}>
            {isLoading ? (
              <Skeleton variant="rounded" height="100%" />
            ) : (
              <ResponsiveChoropleth
                data={data}
                theme={nivoTheme}
                features={geoData.features}
                colors={RAMP.map((alpha) => `${tokens.accent}${alpha}`)}
                domain={[0, max]}
                unknownColor={tokens.border}
                label="properties.name"
                valueFormat=".0f"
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
                  <Typography variant="body2" sx={{ color: tokens.muted }}>{d.value}</Typography>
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
