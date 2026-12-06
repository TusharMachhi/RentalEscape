"use client";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu as MenuIcon,
  Settings,
  User,
  CircleQuestionMark,
  CalendarDays,
  Info,
  ShieldLock,
  LogOut,
  KeyRound,
} from "lucide-react";
import authService from "@/features/auth/services/auth.service.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  useHydratedCurrentUser,
} from "@/features/auth/hooks/useCurrentUser.js";
import { clearAuthenticatedCache } from "@/features/auth/utils/clearAuthenticatedCache";

const Menu = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useHydratedCurrentUser();

  const logout = async () => {
    await authService.logout().catch(() => {});
    clearAuthenticatedCache(queryClient);
    router.push("/login");
  };
  const menuItemClass = "min-h-10 px-3 py-2 text-sm [&_svg:not([class*='size-'])]:size-4.5";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Open account menu"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dad3d3a5] p-2 outline-1 hover:bg-[#beb7b7a5]"
        >
          <MenuIcon size={16} color="#474444" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent sideOffset={10} className="w-56 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuItem asChild className={menuItemClass}>
            <Link href="/about">
              <Info />
              <span>About EscapeRental</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className={menuItemClass}>
            <Link href="/bookings">
              <CalendarDays />
              <span>Bookings</span>
            </Link>
          </DropdownMenuItem>
          {user && (
            <>
              <DropdownMenuItem asChild className={menuItemClass}>
                <Link href="/profile">
                  <User />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={menuItemClass}>
                <Link href="/change-password">
                  <KeyRound />
                  <span>Change password</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className={menuItemClass}>
                <Link href="/settings">
                  <Settings />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuItem asChild className={menuItemClass}>
            <Link href="/help">
              <CircleQuestionMark />
              <span>Help center</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {user ? (
            <DropdownMenuItem onSelect={logout} className={menuItemClass}>
              <LogOut />
              <span>Sign out</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild variant="destructive" className={menuItemClass}>
              <Link href="/login">
                <ShieldLock />
                <span>Sign in</span>
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Menu;
