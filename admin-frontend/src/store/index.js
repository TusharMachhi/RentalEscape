import { configureStore, createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "auth",
  initialState: { user: null },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
    },
  },
});
const themeSlice = createSlice({
  name: "theme",
  initialState: {
    mode:
      typeof localStorage === "undefined"
        ? "light"
        : localStorage.getItem("admin-theme") || "light",
  },
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
  },
});
const uiSlice = createSlice({
  name: "ui",
  initialState: { sidebarOpen: true, notificationsOpen: false },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    toggleNotifications: (state) => {
      state.notificationsOpen = !state.notificationsOpen;
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;
export const { toggleTheme } = themeSlice.actions;
export const { toggleSidebar, toggleNotifications } = uiSlice.actions;
export const store = configureStore({
  reducer: {
    auth: userSlice.reducer,
    theme: themeSlice.reducer,
    ui: uiSlice.reducer,
  },
});
export const selectAdminUser = (state) => state.auth.user;
export const selectAdminTheme = (state) => state.theme.mode;
export const selectAdminSidebarOpen = (state) => state.ui.sidebarOpen;
