import Link from "next/link";

import Search from "./Search";

import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuIndicator,
} from "@/components/ui/navigation-menu";

import Logo from "./Logo";
import Menu from "./Menu";

import NavMenu from "./NavMenu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

const NavBar = () => {
  return (
    <>
      <div className="flex flex-wrap w-full justify-between items-center p-4 shadow-sm  md:px-4 md:py-0 ">
        <div className="flex-2 cursor-pointer">
          <Logo />
        </div>

        <div className=" order-last w-full md:order-0 md:flex-5">
          <Search />
        </div>

        <div className="flex-2 ">
          <NavMenu />
        </div>

        <div className="flex-1 flex items-center md:justify-end space-x-6">
          <Avatar className="cursor-pointer size-9 outline-1">
            <AvatarImage src="" />

            <AvatarFallback>TM</AvatarFallback>
          </Avatar>
          <Menu />
        </div>
      </div>
    </>
  );
};
export default NavBar;
