import React from "react";
import { Bell, Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/button";

const NavMenu = () => {
  return (
    <>
      <div className="flex items-center space-x-6 justify-end mr-4 md:mr-0">
        <Button className="cursor-pointer hidden md:block">
          <Link href="/becomehost">Become a Host</Link>
        </Button>
        <Link href="favourite">
          <Heart className="cursor-pointer h-5 w-5" color="#635e5e" />
        </Link>
        <Link href="notification">
          <Bell className="cursor-pointer h-5 w-5" color="#635e5e" />
        </Link>
      </div>
    </>
  );
};

export default NavMenu;
