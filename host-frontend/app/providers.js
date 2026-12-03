"use client";

import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { queryClient } from "@/lib/query-client.js";
import { store } from "@/store/index.js";
import { setTheme } from "@/store/index.js";
import { useSessionExpiry } from "@/hooks/use-auth.js";

function AppEffects() {
  const dispatch = useDispatch();
  useSessionExpiry();
  useEffect(() => {
    const theme = localStorage.getItem("host-theme") || "light";
    dispatch(setTheme(theme));
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [dispatch]);
  return null;
}

export default function Providers({ children }) {
  return <Provider store={store}><QueryClientProvider client={queryClient}><AppEffects />{children}</QueryClientProvider></Provider>;
}
