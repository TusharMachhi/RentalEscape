"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { useHydratedCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";
import { getHostEntry } from "@/features/host/utils/hostEntry.mjs";

const NavMenu = () => {
  const router = useRouter();
  const { data: user } = useHydratedCurrentUser();
  const hostEntry = getHostEntry(user);

  const hostAction = () => {
    if (hostEntry.destination === "login") {
      router.push(`/login?next=${encodeURIComponent("/host/apply")}`);
    } else if (hostEntry.destination === "application") {
      router.push("/host/application");
    } else if (hostEntry.destination === "apply") {
      router.push("/host/apply");
    }
  };

  return (
    <div className="flex items-center space-x-3 justify-end mr-4 md:mr-0 md:space-x-6">
      <nav aria-label="Main navigation" className="hidden items-center gap-5 xl:flex">
        <Link href="/about" className="text-sm font-medium text-gray-700 transition hover:text-[#DA1249]">About</Link>
        <Link href="/bookings" className="text-sm font-medium text-gray-700 transition hover:text-[#DA1249]">Bookings</Link>
        <Link href="/help" className="text-sm font-medium text-gray-700 transition hover:text-[#DA1249]">Help</Link>
      </nav>
      {hostEntry.destination === "dashboard" ? (
        <Button
          asChild
          className="cursor-pointer px-2 text-xs md:px-3 md:text-sm"
        >
          <Link href="/host/dashboard">{hostEntry.label}</Link>
        </Button>
      ) : (
        <Button
          className="cursor-pointer px-2 text-xs md:px-3 md:text-sm"
          onClick={hostAction}
        >
          {hostEntry.label}
        </Button>
      )}
      <Link href="/favorites" aria-label="Favorites">
        <Heart className="cursor-pointer h-5 w-5" color="#635e5e" />
      </Link>
    </div>
  );
};

export default NavMenu;
