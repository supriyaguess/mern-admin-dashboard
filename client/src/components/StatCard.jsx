import React from "react";
import { Box, Skeleton, Typography, useTheme } from "@mui/material";
import { ArrowDownwardRounded, ArrowUpwardRounded } from "@mui/icons-material";

// KPI card. `changePct` is null when there is no comparable period; then `note` explains the scope.
const StatCard = ({ label, value, changePct, compareLabel, note, loading }) => {
  const { tokens } = useTheme();
  const hasChange = changePct !== null && changePct !== undefined;
  const up = changePct >= 0;
  const color = up ? tokens.success : tokens.danger;
  const Arrow = up ? ArrowUpwardRounded : ArrowDownwardRounded;

  return (
    <Box sx={{ background: tokens.surface, border: `1px solid ${tokens.border}`, borderRadius: "10px", p: 2.5, minWidth: 0 }}>
      <Typography variant="body2" sx={{ color: tokens.muted }}>{label}</Typography>
      {loading ? (
        <>
          <Skeleton width="60%" height={40} />
          <Skeleton width="80%" height={18} />
        </>
      ) : (
        <>
          <Typography sx={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", mt: 0.75, mb: 0.5 }}>
            {value}
          </Typography>
          {hasChange ? (
            <Box display="flex" alignItems="center" gap={0.75}>
              <Box display="flex" alignItems="center" sx={{ color, fontWeight: 500, fontSize: 12.5 }}>
                <Arrow sx={{ fontSize: 14 }} />
                {Math.abs(changePct)}%
              </Box>
              <Typography variant="caption" sx={{ color: tokens.muted }}>{compareLabel}</Typography>
            </Box>
          ) : (
            <Typography variant="caption" sx={{ color: tokens.muted }}>{note}</Typography>
          )}
        </>
      )}
    </Box>
  );
};

export default StatCard;
