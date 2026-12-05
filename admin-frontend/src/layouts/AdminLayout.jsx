import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { Activity, BarChart3, Building2, CalendarDays, ChevronLeft, CreditCard, LayoutDashboard, LogOut, Moon, PanelLeft, Settings, Shield, Sun, Users, Wallet, Bell, Star, Tags } from "lucide-react";
import PageTransition from "../components/common/PageTransition.jsx";
import { clearUser, selectAdminSidebarOpen, selectAdminTheme, selectAdminUser, toggleSidebar, toggleTheme } from "../store/index.js";
import { queryClient } from "../lib/queryClient.js";
import { propertyKeys } from "../features/properties/propertyHooks.js";
import { propertyApi } from "../features/properties/propertyApi.js";
import { unwrap } from "../services/apiClient.js";
import { useAdminLogout } from "../features/auth/authHooks.js";
import { useAdminOverview } from "../features/dashboard/dashboardHooks.js";

const sections = [
  { label: "Workspace", links: [{ to: "/dashboard", title: "Overview", icon: LayoutDashboard, end: true }, { to: "/users", title: "Users", icon: Users }, { to: "/hosts", title: "Hosts", icon: Shield }, { to: "/properties", title: "Properties", icon: Building2 }, { to: "/categories", title: "Categories", icon: Tags }, { to: "/bookings", title: "Bookings", icon: CalendarDays }, { to: "/reviews", title: "Reviews", icon: Star }] },
  { label: "Finance", links: [{ to: "/payouts", title: "Payouts", icon: Wallet }, { to: "/transactions", title: "Transactions", icon: CreditCard }, { to: "/reports", title: "Reports", icon: BarChart3 }, { to: "/activity", title: "Activity", icon: Activity }] },
];

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectAdminUser);
  const open = useSelector(selectAdminSidebarOpen);
  const theme = useSelector(selectAdminTheme);
  const logout = useAdminLogout();
  const overview = useAdminOverview();
  const alerts = overview.data?.alerts?.failedPayments || 0;
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("admin-theme", theme); }, [theme]);
  useEffect(() => { const onExpired = () => { dispatch(clearUser()); queryClient.removeQueries({ queryKey: ["current-admin"] }); navigate("/login", { replace: true }); }; window.addEventListener("admin:session-expired", onExpired); return () => window.removeEventListener("admin:session-expired", onExpired); }, [dispatch, navigate]);
  const signOut = async () => { await logout.mutateAsync().catch(() => {}); navigate("/login", { replace: true }); };

  return <div className={`admin-shell ${open ? "sidebar-open" : "sidebar-collapsed"}`}>
    <motion.aside className="sidebar" animate={{ width: open ? 250 : 82 }} transition={{ duration: .22, ease: "easeOut" }}>
      <div className="brand-row"><NavLink to="/dashboard" className="brand-mark" aria-label="EscapeRental Admin"><span className="brand-glyph">e</span>{open && <span className="brand-name">escape<span>rental</span><small>CONTROL CENTER</small></span>}</NavLink><button className="collapse-button" onClick={() => dispatch(toggleSidebar())} aria-label={open ? "Collapse sidebar" : "Expand sidebar"}><PanelLeft size={17}/></button></div>
      <nav className="side-nav" aria-label="Main navigation">{sections.map((section) => <div className="nav-section" key={section.label}><span className="nav-section-label">{open ? section.label : "···"}</span>{section.links.map(({ to, title, icon: Icon, end }) => <NavLink key={to} to={to} end={end} title={!open ? title : undefined} onClick={() => { if (window.innerWidth <= 780 && open) dispatch(toggleSidebar()); }} onMouseEnter={() => { if (to === "/properties") queryClient.prefetchQuery({ queryKey: propertyKeys.list({ page: 1, limit: 10, status: "unapproved" }), queryFn: ({ signal }) => propertyApi.list(signal, { page: 1, limit: 10, status: "unapproved" }).then(unwrap) }); }} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18}/>{open && <span>{title}</span>}</NavLink>)}</div>)}</nav>
      <div className="sidebar-bottom"><NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} title={!open ? "Settings" : undefined}><Settings size={18}/>{open && <span>Settings</span>}</NavLink><button className="nav-link signout-link" onClick={signOut} title={!open ? "Sign out" : undefined}><LogOut size={18}/>{open && <span>Sign out</span>}</button><div className="sidebar-profile"><span className="profile-avatar">{user?.userName?.[0]?.toUpperCase() || "A"}</span>{open && <span className="profile-name">{user?.userName || "Administrator"}<small>Platform admin</small></span>}{open && <ChevronLeft size={14}/>}</div></div>
    </motion.aside>
    <div className="workspace"><header className="topbar"><div className="crumb"><button className="mobile-menu" aria-label="Toggle navigation" onClick={() => dispatch(toggleSidebar())}><PanelLeft size={18}/></button><span>EscapeRental</span><span className="crumb-sep">/</span><strong>Admin Console</strong></div><div className="topbar-actions"><span className="environment"><i/> Live overview</span><button className="icon-button theme-toggle" onClick={() => dispatch(toggleTheme())} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>{theme === "light" ? <Moon size={17}/> : <Sun size={17}/>}</button><button className="icon-button notification-button" aria-label={`${alerts} failed payment alerts`} onClick={() => navigate("/reports")}><Bell size={17}/>{alerts > 0 && <i className="notification-dot"/>}</button><button className="topbar-user" onClick={() => navigate("/profile")}><span className="profile-avatar small-avatar">{user?.userName?.[0]?.toUpperCase() || "A"}</span><span>{user?.userName || "Admin"}</span></button></div></header><main className="page-content"><PageTransition><Outlet/></PageTransition></main><footer className="app-footer"><span>EscapeRental Admin</span><span>Marketplace operations · v1</span></footer></div>
  </div>;
}
