'use client';

import Link from 'next/link';
import React from 'react';

type LinkButtonProps = {
  href: string;
  label?: string;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export default function LinkButton({
  href,
  label = 'View',
  icon,
  className = '',
  children,
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={`relative inline-flex items-center justify-center px-5 py-2 text-[14px]
        overflow-hidden font-medium transition duration-300 ease-out rounded-md cursor-pointer
        group bg-[#273878] text-white hover:text-white ${className}`}
    >
      {/* animated hover overlay */}
      <span
        className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#628EFF] via-[#8740CD] to-[#580475] 
        transition-all duration-300 ease-out transform -translate-x-full group-hover:translate-x-0"
      ></span>

      <span className="relative z-10 flex items-center gap-2">
        {icon && <span className="text-white">{icon}</span>}
        {children || label}
      </span>
    </Link>
  );
}
