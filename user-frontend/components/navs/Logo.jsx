import React from "react";
import Image from "next/image";

const Logo = () => {
  return (
    <div className="flex items-center">
      <Image src="/logo.png" alt="brand logo" width={40} height={40} />
      <span className="text-[#DA1249] hidden md:block">EscpeRental</span>
    </div>
  );
};

export default Logo;
