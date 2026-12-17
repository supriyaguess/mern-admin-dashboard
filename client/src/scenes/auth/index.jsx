import React, { useState } from "react";
import { Alert, Box, Button, Link, TextField, Typography, useTheme } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useLoginMutation, useRegisterMutation } from "state/api";
import { setCredentials } from "state/authSlice";
import { getErrorMessage } from "components/FormDialog";

const HIGHLIGHTS = ["Revenue, units and orders for any period", "Low-stock alerts on your catalog", "Role-based access for your team"];

// handles both the login and register screens, based on the `mode` prop
const Auth = ({ mode = "login" }) => {
  const { tokens } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const token = useSelector((s) => s.auth.token);

  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [login, { isLoading: loggingIn }] = useLoginMutation();
  const [register, { isLoading: registering }] = useRegisterMutation();

  if (token) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = isLogin
        ? await login({ email: form.email, password: form.password }).unwrap()
        : await register(form).unwrap();
      dispatch(setCredentials(payload));
      // go back to the page the user originally asked for
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <Box display="grid" gridTemplateColumns={{ xs: "1fr", md: "1fr 1fr" }} minHeight="100vh">
      <Box
        sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", justifyContent: "space-between", p: 6, background: tokens.sidebar, borderRight: `1px solid ${tokens.border}` }}
      >
        <Box display="flex" alignItems="center" gap={1.25}>
          <Box sx={{ width: 22, height: 22, borderRadius: "6px", background: tokens.accent }} />
          <Typography sx={{ fontWeight: 600, fontSize: 15 }}>Ecomvision</Typography>
        </Box>
        <Box>
          <Typography variant="h1" sx={{ maxWidth: 420, mb: 3 }}>Know how your store is doing, at a glance.</Typography>
          <Box display="grid" gap={1.25}>
            {HIGHLIGHTS.map((text) => (
              <Typography key={text} sx={{ color: tokens.muted }}>– {text}</Typography>
            ))}
          </Box>
        </Box>
        <Typography variant="caption" sx={{ color: tokens.muted }}>Admin dashboard</Typography>
      </Box>

      <Box display="flex" alignItems="center" justifyContent="center" p={3}>
        <Box component="form" onSubmit={handleSubmit} display="grid" gap={2} width="min(380px, 100%)">
          <Box>
            <Typography variant="h2">{isLogin ? "Sign in" : "Create your account"}</Typography>
            <Typography variant="body2" sx={{ color: tokens.muted, mt: 0.5 }}>
              {isLogin ? "Welcome back. Enter your details to continue." : "It takes less than a minute."}
            </Typography>
          </Box>

          {error && <Alert severity="error">{error}</Alert>}

          {!isLogin && <TextField label="Name" required value={form.name} onChange={set("name")} />}
          <TextField label="Email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
          <TextField
            label="Password"
            type="password"
            required
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={form.password}
            onChange={set("password")}
            helperText={isLogin ? "" : "At least 8 characters"}
          />

          <Button type="submit" variant="contained" size="large" disabled={loggingIn || registering}>
            {isLogin ? "Sign in" : "Create account"}
          </Button>

          <Typography variant="body2" sx={{ color: tokens.muted }}>
            {isLogin ? "New here? " : "Already have an account? "}
            <Link component="button" type="button" onClick={() => navigate(isLogin ? "/register" : "/login")} sx={{ color: tokens.accent, verticalAlign: "baseline" }}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Auth;
