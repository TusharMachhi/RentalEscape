"use client";

import { Provider } from "react-redux";
import { store } from "@/store/index.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient());
  return <QueryClientProvider client={queryClient}><Provider store={store}>{children}</Provider></QueryClientProvider>;
}
