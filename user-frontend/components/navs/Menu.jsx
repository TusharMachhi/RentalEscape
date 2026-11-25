"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Menu as MenuIcon,
  Settings,
  User,
  CircleQuestionMark,
  ShieldLock,
  LogOut,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const Menu = () => {
  const [isLogin, setIsLogin] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className=" flex items-center rounded-full justify-center  w-9 h-9 bg-[#dad3d3a5] p-2 hover:bg-[#beb7b7a5] cursor-pointer outline-1">
            <MenuIcon size="16" color="#474444" className="outline-0" />
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent sideOffset={10}>
          <DropdownMenuGroup>
            {isLogin && (
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User /> <span>Profile</span>
                </Link>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem asChild>
              <Link href="/help">
                <CircleQuestionMark /> <span>Help center</span>
              </Link>
            </DropdownMenuItem>
            {isLogin && (
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings /> <span>settings</span>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {isLogin ? (
              <DropdownMenuItem variant="destructive">
                <LogOut />
                <span>Logout</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem asChild variant="destructive">
                <Link href="/login">
                  <ShieldLock /> <span>Login</span>
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default Menu;

