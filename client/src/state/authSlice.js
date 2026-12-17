import { createSlice } from "@reduxjs/toolkit";

// The session is kept in localStorage so a refresh doesn't log the user out.
const stored = (() => {
  try {
    return JSON.parse(localStorage.getItem("auth")) || {};
  } catch {
    return {};
  }
})();

const authSlice = createSlice({
  name: "auth",
  initialState: { token: stored.token || null, user: stored.user || null },
  reducers: {
    setCredentials: (state, { payload }) => {
      state.token = payload.token;
      state.user = payload.user;
      localStorage.setItem("auth", JSON.stringify({ token: payload.token, user: payload.user }));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem("auth");
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

export const isAdminRole = (user) => ["admin", "superadmin"].includes(user?.role);
