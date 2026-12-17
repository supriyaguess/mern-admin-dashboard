import React from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { InboxOutlined } from "@mui/icons-material";

const EmptyState = ({ title = "Nothing here yet", description, action }) => {
  const { tokens } = useTheme();
  return (
    <Box textAlign="center" py={6} px={2} sx={{ color: tokens.muted }}>
      <InboxOutlined sx={{ fontSize: 32, mb: 1 }} />
      <Typography variant="h5" sx={{ color: tokens.text }}>{title}</Typography>
      {description && <Typography variant="body2" mt={0.5}>{description}</Typography>}
      {action && <Box mt={2}>{action}</Box>}
    </Box>
  );
};

export default EmptyState;
