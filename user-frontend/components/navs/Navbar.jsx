"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Search from "./Search";

import Logo from "./Logo";
import Menu from "./Menu";

import NavMenu from "./NavMenu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Suspense } from "react";
import { useHydratedCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";

function NavBarFallback() {
  return (
    <header aria-busy="true" aria-label="Loading navigation" className="sticky top-0 z-50 flex min-h-[72px] flex-wrap items-center justify-between gap-3 bg-white p-4 shadow-sm md:h-[72px] md:flex-nowrap md:px-4 md:py-0">
      <div className="flex items-center gap-2">
        <span className="size-10 animate-pulse rounded-full bg-gray-100" />
        <span className="hidden h-4 w-24 animate-pulse rounded bg-gray-100 md:block" />
      </div>
      <div className="order-last h-11 w-full animate-pulse rounded-lg bg-gray-100 md:order-0 md:w-[45%]" />
      <div className="h-8 w-24 animate-pulse rounded bg-gray-100" />
      <div className="flex gap-3"><span className="size-9 animate-pulse rounded-full bg-gray-100" /><span className="size-9 animate-pulse rounded-full bg-gray-100" /></div>
    </header>
  );
}

const NavBar = () => (
  <Suspense fallback={<NavBarFallback />}>
    <NavBarContent />
  </Suspense>
);

function NavBarContent() {
  const pathname = usePathname();
  const { data: user } = useHydratedCurrentUser();
  if (pathname?.startsWith("/host/dashboard")) return null;
  const profileName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.userName || "Your profile";
  const initials = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <>
      <div className="bg-white sticky shadow-sm  top-0 z-50 flex flex-wrap w-full mx-auto justify-between items-center p-4 md:px-4 md:py-0 ">
        <div className="flex-2 cursor-pointer">
          <Logo />
        </div>

        <div className=" order-last w-full md:order-0 md:flex-5">
          <Suspense
            fallback={
              <div className="my-4 h-11 w-full md:w-[65%] md:mx-auto" />
            }
          >
            <Search />
          </Suspense>
        </div>

        <div className="flex-2 ">
          <NavMenu />
        </div>

        <div className="flex-1 flex items-center md:justify-end space-x-6">
          <Link
            href={user ? "/profile" : "/login"}
            aria-label={user ? `${profileName}, open profile` : "Sign in to your profile"}
            title={user ? "Open profile" : "Sign in"}
            className="rounded-full outline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#DA1249]"
          >
            <Avatar className="size-9 outline-1">
              <AvatarImage
                src={user?.profile?.secureUrl || undefined}
                alt={`${profileName} profile photo`}
              />
              <AvatarFallback>{user ? initials || "U" : "U"}</AvatarFallback>
            </Avatar>
          </Link>
          <Menu />
        </div>
      </div>
    </>
  );
};
export default NavBar;
