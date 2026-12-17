import React from "react";
import { Box, Button, Typography, useTheme } from "@mui/material";
import { useNavigate } from "react-router-dom";

// Used for unknown URLs (variant="notfound") and for pages the user's role can't open (variant="forbidden")
const MESSAGES = {
  notfound: { code: "404", title: "Page not found", text: "The page you're looking for doesn't exist or was moved." },
  forbidden: { code: "403", title: "No access", text: "Your account doesn't have permission to view this page." },
};

const NotFound = ({ variant = "notfound" }) => {
  const { tokens } = useTheme();
  const navigate = useNavigate();
  const { code, title, text } = MESSAGES[variant];

  return (
    <Box textAlign="center" py={10}>
      <Typography sx={{ fontSize: 56, fontWeight: 600, letterSpacing: "-0.03em", color: tokens.accent }}>{code}</Typography>
      <Typography variant="h3" mt={1}>{title}</Typography>
      <Typography sx={{ color: tokens.muted, mt: 1, mb: 3 }}>{text}</Typography>
      <Button variant="contained" onClick={() => navigate("/dashboard")}>Back to dashboard</Button>
    </Box>
  );
};

export default NotFound;
