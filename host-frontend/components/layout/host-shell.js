"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Activity, BarChart3, Building2, CalendarDays, ChevronDown, CircleDollarSign, Home, LogOut, Menu, MessageSquareText, Moon, Settings, Sun, UserRound, Wallet, X } from "lucide-react";
import { toggleSidebar, setTheme, selectHostSidebarOpen, selectHostTheme } from "@/store/index.js";
import { useCurrentUser, useHostLogout, useSessionExpiry } from "@/hooks/use-auth.js";
import { Button } from "@/components/common/ui.js";

const navItems = [
  ["Overview", "/dashboard", Home], ["Properties", "/dashboard/properties", Building2], ["Bookings", "/dashboard/bookings", CalendarDays], ["Calendar", "/dashboard/calendar", CalendarDays], ["Reviews", "/dashboard/reviews", MessageSquareText], ["Earnings", "/dashboard/earnings", CircleDollarSign], ["Payouts", "/dashboard/payouts", Wallet], ["Analytics", "/dashboard/analytics", BarChart3], ["Profile", "/dashboard/profile", UserRound], ["Settings", "/dashboard/settings", Settings],
];

export function HostShell({ children }) {
  useSessionExpiry();
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const open = useSelector(selectHostSidebarOpen);
  const theme = useSelector(selectHostTheme);
  const { data: user } = useCurrentUser();
  const logout = useHostLogout();
  const [mobile, setMobile] = useState(false);

  function changeTheme() {
    const next = theme === "dark" ? "light" : "dark";
    dispatch(setTheme(next));
    localStorage.setItem("host-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  }
  async function signOut() { await logout.mutateAsync().catch(() => {}); router.replace("/login"); }

  return <div className="app-shell">
    {mobile && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobile(false)} />}
    <aside className={`sidebar ${open ? "" : "sidebar-collapsed"} ${mobile ? "sidebar-mobile-open" : ""}`}>
      <Link href="/dashboard" className="brand"><span className="brand-icon">E</span>{open && <span>escape<span className="brand-light">rental</span><small>HOST STUDIO</small></span>}</Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav aria-label="Host dashboard">{navItems.map(([label, href, Icon]) => <Link onClick={() => setMobile(false)} className={`nav-link ${pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`)) ? "active" : ""}`} href={href} key={href} title={!open ? label : undefined}><Icon size={18} /><span>{label}</span></Link>)}</nav>
      {open && <div className="sidebar-help"><div className="help-icon"><Activity size={16} /></div><strong>Host support</strong><p>Need help with your listing?</p><a href="mailto:support@escaperental.com">Contact support ↗</a></div>}
    </aside>
    <div className="shell-main">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMobile(true)} aria-label="Open navigation"><Menu size={19} /></button><button className="icon-button desktop-menu" onClick={() => dispatch(toggleSidebar())} aria-label={open ? "Collapse navigation" : "Expand navigation"}><Menu size={19} /></button><div className="breadcrumb">Host workspace <span>/</span> <b>{navItems.find(([, href]) => href === pathname)?.[0] || "Overview"}</b></div><div className="topbar-actions"><button className="icon-button" onClick={changeTheme} aria-label="Toggle color theme">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button><div className="user-menu"><div className="avatar">{user?.userName?.[0]?.toUpperCase() || "H"}</div><div className="user-label"><b>{user?.userName || "Host account"}</b><small>Host</small></div><ChevronDown size={15} /><button className="logout-button" onClick={signOut} disabled={logout.isPending} aria-label="Sign out"><LogOut size={16} /></button></div></div></header>
      <main className="content">{children}</main>
    </div>
  </div>;
}

export function HostGate({ children }) {
  const { data, isPending, isError } = useCurrentUser();
  const router = useRouter();
  useEffect(() => { if (isError || !data) router.replace("/login"); }, [data, isError, router]);
  if (isPending) return <div className="auth-loading"><span className="brand-icon">E</span><p>Opening your workspace…</p></div>;
  if (isError || !data) return <div className="auth-loading">Redirecting to sign in…</div>;
  const roles = [...new Set([...(Array.isArray(data.roles) ? data.roles : []), data.role].filter(Boolean))];
  if (!roles.includes("host")) return <div className="auth-loading"><strong>Host access required</strong><p>This workspace is available after your host application is approved.</p><Button onClick={() => router.replace("/login")}>Back to sign in</Button></div>;
  return children;
}

export function AuthShell({ children }) { return <div className="auth-layout"><Link href="/login" className="brand"><span className="brand-icon">E</span><span>escape<span className="brand-light">rental</span></span></Link><div className="auth-visual"><div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" /><div className="auth-copy"><span className="eyebrow">YOUR STAY, YOUR STORY</span><h2>Make every stay<br /><em>feel like home.</em></h2><p>One calm place to manage the spaces and people you welcome.</p></div><div className="auth-copyright">© EscapeRental · Host Studio</div></div><div className="auth-form-wrap">{children}</div></div>; }
