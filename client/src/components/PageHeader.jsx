import React from "react";
import { Box, Typography, useTheme } from "@mui/material";

// Every page starts with this: title, one line of context, primary action on the right.
const PageHeader = ({ title, subtitle, actions }) => {
  const { tokens } = useTheme();
  return (
    <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} flexWrap="wrap" mb={3}>
      <Box>
        <Typography variant="h2">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: tokens.muted, mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box display="flex" gap={1.5} alignItems="center" flexWrap="wrap">{actions}</Box>}
    </Box>
  );
};

export default PageHeader;
