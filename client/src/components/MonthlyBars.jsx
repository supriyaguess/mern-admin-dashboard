import React from "react";
import { Box, Tooltip, Typography, useTheme } from "@mui/material";
import { formatCurrency } from "utils/format";

// Tiny 12-month bar chart used in the product drawer: [{ month, totalSales }]
const MonthlyBars = ({ data = [] }) => {
  const { tokens } = useTheme();
  const max = Math.max(...data.map((d) => d.totalSales), 1);

  return (
    <Box display="flex" alignItems="flex-end" gap={0.75} height={96}>
      {data.map((d) => (
        <Tooltip key={d.month} title={`${d.month}: ${formatCurrency(d.totalSales)}`} arrow>
          <Box flex={1} display="flex" flexDirection="column" alignItems="center" gap={0.5} height="100%" justifyContent="flex-end">
            <Box sx={{ width: "100%", height: `${(d.totalSales / max) * 100}%`, minHeight: 2, background: tokens.accent, borderRadius: "3px 3px 0 0", opacity: 0.85 }} />
            <Typography sx={{ fontSize: 10, color: tokens.muted }}>{d.month.slice(0, 1)}</Typography>
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
};

export default MonthlyBars;
