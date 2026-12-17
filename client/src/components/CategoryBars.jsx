import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { capitalize } from "utils/format";

// Share of sales by category as horizontal bars (one hue).
// Only shares are shown: the category figures in the dataset are not on the same scale as the daily revenue.
const CategoryBars = ({ categories }) => {
  const { tokens } = useTheme();
  const total = categories.reduce((sum, c) => sum + c.value, 0) || 1;
  const sorted = [...categories].sort((a, b) => b.value - a.value);

  return (
    <Box display="grid" gap={2}>
      {sorted.map(({ name, value }) => {
        const share = (value / total) * 100;
        return (
          <Box key={name}>
            <Box display="flex" justifyContent="space-between" mb={0.75}>
              <Typography variant="body2">{capitalize(name)}</Typography>
              <Typography variant="body2" sx={{ color: tokens.muted }}>{share.toFixed(0)}%</Typography>
            </Box>
            <Box sx={{ height: 6, background: tokens.border, borderRadius: 99 }}>
              <Box sx={{ height: "100%", width: `${share}%`, background: tokens.accent, borderRadius: 99 }} />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default CategoryBars;
