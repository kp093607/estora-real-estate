import { createSlice } from "@reduxjs/toolkit";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("estora_theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore
  }
  return "light";
}

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    theme: getInitialTheme(),
    preloaderDone: false,
    toasts: [],
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem("estora_theme", state.theme);
      } catch {
        // Ignore
      }
    },
    setTheme(state, action) {
      const next = action.payload === "dark" ? "dark" : "light";
      state.theme = next;
      try {
        localStorage.setItem("estora_theme", next);
      } catch {
        // Ignore
      }
    },
    markPreloaderDone(state) {
      state.preloaderDone = true;
    },
    pushToast(state, action) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        type: action.payload.type || "info",
        title: action.payload.title || "",
        message: action.payload.message || "",
      });
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { toggleTheme, setTheme, markPreloaderDone, pushToast, dismissToast } = uiSlice.actions;
export default uiSlice.reducer;
