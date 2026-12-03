import { useQuery } from "@tanstack/react-query";
import { unwrap } from "../../services/apiClient.js";
import { transactionApi } from "./transactionApi.js";
export const useAdminTransactions = (params) => useQuery({ queryKey: ["admin-payments", params], queryFn: ({ signal }) => transactionApi.list(signal, params).then(unwrap), placeholderData: (previous) => previous });
