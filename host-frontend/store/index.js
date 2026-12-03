"use client";
import { configureStore, createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({ name: "ui", initialState: { sidebarOpen: true }, reducers: { toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; }, closeSidebar: (state) => { state.sidebarOpen = false; } } });
const themeSlice = createSlice({ name: "theme", initialState: { mode: "light" }, reducers: { setTheme: (state, action) => { state.mode = action.payload; } } });
export const { toggleSidebar, closeSidebar } = uiSlice.actions;
export const { setTheme } = themeSlice.actions;
export const store = configureStore({ reducer: { ui: uiSlice.reducer, theme: themeSlice.reducer } });
export const selectHostTheme = (state) => state.theme.mode;
export const selectHostSidebarOpen = (state) => state.ui.sidebarOpen;
