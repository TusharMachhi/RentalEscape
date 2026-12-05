"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { clearAuthenticatedCache } from "@/features/auth/utils/clearAuthenticatedCache";
export default function SessionWatcher() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const onExpired = () => {
      clearAuthenticatedCache(queryClient);
      router.replace("/login?expired=1");
    };
    window.addEventListener("user:session-expired", onExpired);
    return () => window.removeEventListener("user:session-expired", onExpired);
  }, [queryClient, router]);
  return null;
}
