import React from "react";
import { Box, Typography, useTheme } from "@mui/material";

// Bordered surface used for every card/section. `caption` states the scope of the data.
const Panel = ({ title, caption, action, children, sx, padded = true, fill = false }) => {
  const { tokens } = useTheme();
  return (
    <Box
      sx={{
        background: tokens.surface,
        border: `1px solid ${tokens.border}`,
        borderRadius: "10px",
        minWidth: 0,
        ...(fill && { display: "flex", flexDirection: "column" }),
        ...sx,
      }}
    >
      {(title || action) && (
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" px={2.5} pt={2.25} pb={padded ? 1 : 1.5}>
          <Box>
            <Typography variant="h5">{title}</Typography>
            {caption && (
              <Typography variant="caption" sx={{ color: tokens.muted }}>
                {caption}
              </Typography>
            )}
          </Box>
          {action}
        </Box>
      )}
      <Box sx={{ ...(padded && { px: 2.5, pb: 2.5, pt: title ? 0.5 : 2.25 }), ...(fill && { flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }) }}>{children}</Box>
    </Box>
  );
};

export default Panel;
