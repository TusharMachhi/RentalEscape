"use client";
import { HostGate, HostShell } from "@/components/layout/host-shell.js";
export default function DashboardLayout({ children }) { return <HostGate><HostShell>{children}</HostShell></HostGate>; }
