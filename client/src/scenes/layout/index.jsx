import React, { useEffect, useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import Navbar from "components/Navbar";
import Sidebar from "components/Sidebar";

const Layout = () => {
  const isNonMobile = useMediaQuery("(min-width: 900px)");
  const [isSidebarOpen, setIsSidebarOpen] = useState(isNonMobile);

  // open by default on desktop, closed by default on mobile
  useEffect(() => setIsSidebarOpen(isNonMobile), [isNonMobile]);
  const user = useSelector((state) => state.auth.user);

  return (
    <Box display="flex" minHeight="100vh">
      <Sidebar
        user={user}
        isNonMobile={isNonMobile}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <Box flexGrow={1} minWidth={0}>
        <Navbar user={user} onToggleSidebar={() => setIsSidebarOpen((open) => !open)} />
        <Box component="main" sx={{ maxWidth: 1400, mx: "auto", px: { xs: 2, md: 4 }, py: 3.5 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
