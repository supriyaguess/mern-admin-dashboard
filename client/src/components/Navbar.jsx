import React, { useState } from "react";
import { Avatar, Box, Button, Divider, IconButton, Menu, MenuItem, Tooltip, Typography, useTheme } from "@mui/material";
import { DarkModeOutlined, LightModeOutlined, LogoutOutlined, MenuRounded } from "@mui/icons-material";
import { useDispatch } from "react-redux";
import { setMode } from "state";
import { logout } from "state/authSlice";

const Navbar = ({ user, onToggleSidebar }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const { tokens } = theme;
  const [anchorEl, setAnchorEl] = useState(null);
  const isDark = theme.palette.mode === "dark";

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
      <IconButton onClick={onToggleSidebar} aria-label="Toggle navigation">
        <MenuRounded />
      </IconButton>

      <Box display="flex" alignItems="center" gap={1}>
        <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
          <IconButton onClick={() => dispatch(setMode())} aria-label="Toggle colour mode">
            {isDark ? <LightModeOutlined /> : <DarkModeOutlined />}
          </IconButton>
        </Tooltip>

        <Button onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ gap: 1, px: 1 }} aria-label="Account menu">
          <Avatar sx={{ width: 28, height: 28, fontSize: 12, background: tokens.accent, color: tokens.onAccent }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Typography sx={{ fontSize: 13, display: { xs: "none", sm: "block" } }}>{user?.name}</Typography>
        </Button>

        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
          <Box px={2} py={1}>
            <Typography sx={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>{user?.email}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => dispatch(logout())} sx={{ gap: 1, fontSize: 13 }}>
            <LogoutOutlined sx={{ fontSize: 16 }} /> Log out
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default Navbar;
