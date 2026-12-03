import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCurrentAdmin } from "../../features/auth/authHooks.js";
import { LoadingPanel } from "./Feedback.jsx";

export default function AdminGate() {
  const { data, isPending, isError } = useCurrentAdmin();
  const location = useLocation();
  if (isPending) return <main className="auth-loading"><LoadingPanel height={180}/><p>Verifying administrator access…</p></main>;
  if (isError || data?.role !== "admin") return <Navigate to="/login" replace state={{ from: location.pathname }}/>;
  return <Outlet/>;
}
