import React, { useState } from "react";
import { Alert, Box, Button, Link, TextField, Typography, useTheme } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useLoginMutation, useRegisterMutation } from "state/api";
import { setCredentials } from "state/authSlice";
import { getErrorMessage } from "components/FormDialog";

// handles both the login and register screens, based on the `mode` prop
const Auth = ({ mode = "login" }) => {
  const theme = useTheme();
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

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center">
      <Box
        component="form"
        onSubmit={handleSubmit}
        display="grid"
        gap="1rem"
        width="min(400px, 90vw)"
        p="2rem"
        borderRadius="0.55rem"
        backgroundColor={theme.palette.background.alt}
      >
        <Typography variant="h3" fontWeight="bold">ECOMVISION</Typography>
        <Typography color={theme.palette.secondary[300]}>
          {isLogin ? "Sign in to your dashboard" : "Create your account"}
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        {!isLogin && <TextField label="Name" required value={form.name} onChange={set("name")} />}
        <TextField label="Email" type="email" required value={form.email} onChange={set("email")} />
        <TextField
          label="Password"
          type="password"
          required
          value={form.password}
          onChange={set("password")}
          helperText={isLogin ? "" : "Minimum 8 characters"}
        />

        <Button type="submit" variant="contained" disabled={loggingIn || registering}>
          {isLogin ? "Login" : "Register"}
        </Button>

        <Typography variant="body2">
          {isLogin ? "No account? " : "Already registered? "}
          <Link component="button" type="button" onClick={() => navigate(isLogin ? "/register" : "/login")}>
            {isLogin ? "Register" : "Login"}
          </Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default Auth;
