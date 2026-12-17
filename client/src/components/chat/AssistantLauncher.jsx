import React, { useEffect, useState } from "react";
import { Box, Fab, IconButton, Paper, Typography, useTheme } from "@mui/material";
import { AutoAwesome, CloseRounded } from "@mui/icons-material";
import ChatPanel from "./ChatPanel";

const HINT_KEY = "nova-hint-seen";

// Floating "Ask Nova" button on every page, plus a one-time welcome bubble.
const AssistantLauncher = () => {
  const { tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(HINT_KEY)) return undefined;
    const timer = setTimeout(() => setShowHint(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const dismissHint = () => {
    localStorage.setItem(HINT_KEY, "1");
    setShowHint(false);
  };

  const openChat = () => {
    dismissHint();
    setOpen(true);
  };

  return (
    <>
      {!open && (
        <Box sx={{ position: "fixed", right: { xs: 16, md: 28 }, bottom: { xs: 16, md: 28 }, zIndex: 1200, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 1.5 }}>
          {showHint && (
            <Paper
              role="status"
              elevation={0}
              sx={{ position: "relative", maxWidth: 260, p: 1.75, pr: 4, borderRadius: "12px", background: tokens.surface, border: `1px solid ${tokens.ai}`, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}
            >
              <Typography sx={{ fontSize: 13.5, fontWeight: 600, mb: 0.25 }}>Hi, I'm Nova</Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.muted }}>
                Ask me about your revenue, orders, top products or low stock.
              </Typography>
              <IconButton size="small" onClick={dismissHint} aria-label="Dismiss" sx={{ position: "absolute", top: 4, right: 4 }}>
                <CloseRounded sx={{ fontSize: 16 }} />
              </IconButton>
            </Paper>
          )}
          <Fab
            variant="extended"
            onClick={openChat}
            aria-label="Ask Nova, the AI assistant"
            sx={{
              background: tokens.ai,
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 600,
              fontSize: 14,
              gap: 1,
              boxShadow: "0 8px 24px rgba(109, 74, 255, 0.35)",
              "&:hover": { background: tokens.ai, filter: "brightness(1.08)" },
            }}
          >
            <AutoAwesome sx={{ fontSize: 20 }} />
            Ask Nova
          </Fab>
        </Box>
      )}
      <ChatPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default AssistantLauncher;
