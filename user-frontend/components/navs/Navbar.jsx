import Link from "next/link";

import Search from "./Search";

import Logo from "./Logo";
import Menu from "./Menu";

import NavMenu from "./NavMenu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Suspense } from "react";

const NavBar = () => {
  return (
    <>
      <div className="bg-white sticky shadow-sm  top-0 z-50 flex flex-wrap w-full mx-auto justify-between items-center p-4 md:px-4 md:py-0 ">
        <div className="flex-2 cursor-pointer">
          <Logo />
        </div>

        <div className=" order-last w-full md:order-0 md:flex-5">
          <Suspense fallback={<div className="my-4 h-11 w-full md:w-[65%] md:mx-auto" />}><Search /></Suspense>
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
