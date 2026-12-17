import { createSlice } from "@reduxjs/toolkit";

// remembered choice first, then the OS setting
const getInitialMode = () => {
  const saved = localStorage.getItem("mode");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const globalSice = createSlice({
  name: "global",
  initialState: { mode: getInitialMode() },
  reducers: {
    setMode: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
      localStorage.setItem("mode", state.mode);
    },
  },
});

export const { setMode } = globalSice.actions;

export default globalSice.reducer;
