import React from "react";
import { Chip, useTheme } from "@mui/material";
import { capitalize } from "utils/format";

const COLORS = {
  paid: ["success", "successBg"],
  pending: ["warning", "warningBg"],
  refunded: ["danger", "dangerBg"],
  low: ["warning", "warningBg"],
};

const StatusChip = ({ status, label }) => {
  const { tokens } = useTheme();
  const [fg, bg] = COLORS[status] || ["muted", "hover"];
  return (
    <Chip
      size="small"
      label={label || capitalize(status) || "–"}
      sx={{ color: tokens[fg], background: tokens[bg], height: 22 }}
    />
  );
};

export default StatusChip;
