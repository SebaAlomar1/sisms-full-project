import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ThemeMode } from "../theme/theme";
import { readStoredTheme } from "../theme/theme";

interface UiState {
  sidebarOpen: boolean;
  theme: ThemeMode;
}

const initialState: UiState = {
  sidebarOpen: true,
  theme: readStoredTheme(),
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
  },
});

export const { toggleSidebar, setTheme, toggleTheme } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
