import React, { useState } from "react";
import { Avatar, Box, Button, Divider, IconButton, Menu, MenuItem, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import { AutoAwesome, DarkModeOutlined, LightModeOutlined, LogoutOutlined, MenuRounded } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { setMode } from "state";
import { logout } from "state/authSlice";
import ChatPanel from "components/chat/ChatPanel";

const Navbar = ({ user, onToggleSidebar }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const { tokens } = theme;
  const [anchorEl, setAnchorEl] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        height: 56,
        px: { xs: 1.5, md: 3 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: tokens.bg,
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <Box display="flex" alignItems="center" gap={1}>
        <IconButton onClick={onToggleSidebar} aria-label="Toggle navigation">
          <MenuRounded />
        </IconButton>
        {isMobile && <Typography sx={{ fontSize: 15, fontWeight: 600 }}>Ecomvision</Typography>}
      </Box>

      <Box display="flex" alignItems="center" gap={1}>
        <Tooltip title="Ask the assistant">
          <IconButton onClick={() => setChatOpen(true)} aria-label="Open assistant">
            <AutoAwesome />
          </IconButton>
        </Tooltip>
        <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
          <IconButton onClick={() => dispatch(setMode())} aria-label="Toggle colour mode">
            {isDark ? <LightModeOutlined /> : <DarkModeOutlined />}
          </IconButton>
        </Tooltip>

        <Button onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ minWidth: 0, px: 0.5 }} aria-label="Account menu" aria-haspopup="menu" aria-expanded={Boolean(anchorEl)}>
          <Avatar sx={{ width: 28, height: 28, fontSize: 12, background: tokens.accent, color: tokens.onAccent }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
        </Button>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
          <Box px={2} py={1}>
            <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>{user?.email}</Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted, textTransform: "capitalize" }}>{user?.role}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => dispatch(logout())} sx={{ gap: 1, fontSize: 13 }}>
            <LogoutOutlined sx={{ fontSize: 16 }} /> Log out
          </MenuItem>
        </Menu>
      </Box>

      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
    </Box>
  );
};

export default Navbar;
