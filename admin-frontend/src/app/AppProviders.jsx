import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { store } from "../store/index.js";
import { queryClient } from "../lib/queryClient.js";

export default function AppProviders({ children }) {
  return <Provider store={store}><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></Provider>;
}
