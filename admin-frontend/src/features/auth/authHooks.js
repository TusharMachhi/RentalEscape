import { useMutation, useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { clearUser, setUser } from "../../store/index.js";
import api, { unwrap } from "../../services/apiClient.js";

export const useCurrentAdmin = () => {
  const dispatch = useDispatch();
  const query = useQuery({ queryKey: ["current-admin"], queryFn: ({ signal }) => api.get("/users/me", { signal }).then(unwrap), retry: false, staleTime: 60_000 });
  useEffect(() => { if (query.data?.role === "admin") dispatch(setUser(query.data)); }, [dispatch, query.data]);
  return query;
};
export const useAdminLogin = () => {
  const dispatch = useDispatch();
  return useMutation({ mutationFn: (values) => api.post("/users/login-user", values).then(unwrap), onSuccess: (user) => { if (user?.role !== "admin") { api.post("/users/logout-user").catch(() => {}); throw new Error("This account does not have administrator access."); } dispatch(setUser(user)); } });
};
export const useAdminLogout = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: () => api.post("/users/logout-user"), onSettled: () => { dispatch(clearUser()); queryClient.removeQueries({ queryKey: ["current-admin"] }); } });
};
