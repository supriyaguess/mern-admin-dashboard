import React from "react";
import { Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography, Avatar, useTheme } from "@mui/material";
import {
  AdminPanelSettingsOutlined,
  Inventory2Outlined,
  InsightsOutlined,
  PeopleAltOutlined,
  PublicOutlined,
  ReceiptLongOutlined,
  SpaceDashboardOutlined,
  TrendingUpOutlined,
} from "@mui/icons-material";
import { NavLink, useLocation } from "react-router-dom";
import { isAdminRole } from "state/authSlice";

export const SIDEBAR_WIDTH = 240;

const NAV_GROUPS = [
  { items: [{ label: "Dashboard", to: "/dashboard", icon: SpaceDashboardOutlined }] },
  {
    label: "Catalog",
    items: [
      { label: "Products", to: "/products", icon: Inventory2Outlined },
      { label: "Customers", to: "/customers", icon: PeopleAltOutlined, adminOnly: true },
      { label: "Orders", to: "/orders", icon: ReceiptLongOutlined },
    ],
  },
  {
    label: "Analytics",
    items: [
      { label: "Sales", to: "/sales", icon: InsightsOutlined },
      { label: "Geography", to: "/geography", icon: PublicOutlined },
      { label: "Performance", to: "/performance", icon: TrendingUpOutlined, adminOnly: true },
    ],
  },
  {
    label: "Team",
    items: [{ label: "Admins", to: "/team", icon: AdminPanelSettingsOutlined, adminOnly: true }],
  },
];

const SidebarContent = ({ user, onNavigate }) => {
  const { tokens } = useTheme();
  const { pathname } = useLocation();
  const isAdmin = isAdminRole(user);

  return (
    <Box display="flex" flexDirection="column" height="100%" sx={{ background: tokens.sidebar }}>
      <Box display="flex" alignItems="center" gap={1.25} px={3} py={2.5}>
        <Box sx={{ width: 22, height: 22, borderRadius: "6px", background: tokens.accent }} />
        <Typography sx={{ fontWeight: 600, fontSize: 15 }}>Ecomvision</Typography>
      </Box>

      <Box flexGrow={1} overflow="auto" px={1.5} component="nav" aria-label="Main">
        {NAV_GROUPS.map((group, i) => {
          const items = group.items.filter((item) => isAdmin || !item.adminOnly);
          if (!items.length) return null;
          return (
            <Box key={group.label || i} mb={1}>
              {group.label && (
                <Typography
                  sx={{
                    fontSize: 11,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: tokens.muted,
                    px: 1.5,
                    pt: 2,
                    pb: 0.75,
                  }}
                >
                  {group.label}
                </Typography>
              )}
              <List disablePadding>
                {items.map(({ label, to, icon: Icon }) => {
                  const active = pathname === to || pathname.startsWith(`${to}/`);
                  return (
                    <ListItemButton
                      key={to}
                      component={NavLink}
                      to={to}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      sx={{
                        borderRadius: "6px",
                        py: 0.9,
                        px: 1.5,
                        mb: 0.25,
                        color: active ? tokens.accent : tokens.muted,
                        background: active ? tokens.accentSoft : "transparent",
                        "&:hover": { background: active ? tokens.accentSoft : tokens.hover },
                      }}
                    >
                      <ListItemIcon sx={{ minWidth: 30, color: "inherit" }}>
                        <Icon sx={{ fontSize: 18 }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={label}
                        slotProps={{ primary: { fontSize: 13.5, fontWeight: active ? 500 : 400 } }}
                      />
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>

      <Box display="flex" alignItems="center" gap={1.25} p={2} mx={1.5} mb={1} sx={{ borderTop: `1px solid ${tokens.border}` }}>
        <Avatar sx={{ width: 30, height: 30, fontSize: 13, background: tokens.border, color: tokens.text }}>
          {user?.name?.[0]?.toUpperCase()}
        </Avatar>
        <Box minWidth={0}>
          <Typography noWrap sx={{ fontSize: 13, fontWeight: 500 }}>{user?.name}</Typography>
          <Typography noWrap sx={{ fontSize: 12, color: tokens.muted, textTransform: "capitalize" }}>{user?.role}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

// Desktop: a column that slides away. Mobile: a temporary drawer.
const Sidebar = ({ user, isNonMobile, isOpen, onClose }) => {
  const { tokens } = useTheme();

  if (!isNonMobile) {
    return (
      <Drawer open={isOpen} onClose={onClose} slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH } } }}>
        <SidebarContent user={user} onNavigate={onClose} />
      </Drawer>
    );
  }

  return (
    <Box
      component="aside"
      sx={{
        width: isOpen ? SIDEBAR_WIDTH : 0,
        flexShrink: 0,
        overflow: "hidden",
        borderRight: isOpen ? `1px solid ${tokens.border}` : "none",
        transition: "width 150ms ease",
        position: "sticky",
        top: 0,
        height: "100vh",
      }}
    >
      <Box width={SIDEBAR_WIDTH} height="100%">
        <SidebarContent user={user} />
      </Box>
    </Box>
  );
};

export default Sidebar;
