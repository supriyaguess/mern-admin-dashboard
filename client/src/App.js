import { CssBaseline, ThemeProvider } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { themeSettings } from "theme";
import Layout from "scenes/layout";
import Dashboard from "scenes/dashboard";
import Products from "scenes/products";
import Customers from "scenes/customers";
import Orders from "scenes/orders";
import Sales from "scenes/sales";
import Geography from "scenes/geography";
import Performance from "scenes/performance";
import Team from "scenes/team";
import Auth from "scenes/auth";
import NotFound from "scenes/notfound";
import ProtectedRoute from "components/ProtectedRoute";
import { ToastProvider } from "components/ToastProvider";

const ADMIN_ROLES = ["admin", "superadmin"];

function App() {
  const mode = useSelector((state) => state.global.mode);
  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return (
    <div className="app">
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Auth mode="login" />} />
              <Route path="/register" element={<Auth mode="register" />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/sales" element={<Sales />} />
                  <Route path="/geography" element={<Geography />} />

                  <Route element={<ProtectedRoute roles={ADMIN_ROLES} />}>
                    <Route path="/customers" element={<Customers />} />
                    <Route path="/performance" element={<Performance />} />
                    <Route path="/team" element={<Team />} />
                  </Route>

                  {/* old URLs */}
                  <Route path="/transactions" element={<Navigate to="/orders" replace />} />
                  {["overview", "daily", "monthly", "breakdown"].map((p) => (
                    <Route key={p} path={`/${p}`} element={<Navigate to="/sales" replace />} />
                  ))}
                  <Route path="/admin" element={<Navigate to="/team" replace />} />

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Route>
            </Routes>
          </ToastProvider>
        </ThemeProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
