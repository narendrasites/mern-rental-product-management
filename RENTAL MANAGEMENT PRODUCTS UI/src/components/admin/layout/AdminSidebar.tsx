'use client';

import { useState } from 'react';
import { adminRoutes, RouteItem } from '@/lib/constants/routes/adminRoutes';
import Link from 'next/link';
import Image from 'next/image';
import { FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { usePathname } from 'next/navigation';

export default function AdminSidebar({
  isCollapsed,
  isMobileOpen,
  setIsMobileOpen,
}: {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  setIsMobileOpen: (val: boolean) => void;
}) {
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({});
  const pathname = usePathname();

  const toggleSubMenu = (path: string) => {
    setOpenMenus((prev) => ({
      ...prev,
      [path]: !prev[path],
    }));
  };

  const renderRoute = (route: RouteItem) => {
    const Icon = route.icon || (() => <></>);
    const hasChildren = route.children && route.children.length > 0;
    const isOpen = openMenus[route.path];
    const isActive = pathname === route.path;

    return (
      <div key={route.path}>
        {/* Main Route */}
        {hasChildren ? (
          <div
            className="flex items-center justify-between px-4 py-3 hover:bg-white/10 
              text-sm cursor-pointer border-b border-white/10"
            onClick={() => toggleSubMenu(route.path)}
          >
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-5 h-5">
                <Icon size={16} className="min-w-[16px]" />
              </div>
              {!isCollapsed && (
                <span className="md:inline align-middle">{route.name}</span>
              )}
            </div>
            {!isCollapsed && (
              <span className="text-xs">
                {isOpen ? <FaChevronDown /> : <FaChevronRight />}
              </span>
            )}
          </div>
        ) : (
          <Link
            href={route.path}
            onClick={() => setIsMobileOpen(false)}
            className={`flex items-center justify-between px-4 py-3 
              border-b border-white/10 text-sm space-x-2 cursor-pointer
              ${isActive ? 'bg-[#ddcccc26] font-semibold text-white' : 'hover:bg-white/10 text-white/80'}
            `}
          >
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-5 h-5">
                <Icon size={16} className="min-w-[16px]" />
              </div>
              {!isCollapsed && (
                <span className="md:inline align-middle">{route.name}</span>
              )}
            </div>
          </Link>
        )}

        {/* Submenu */}
        {hasChildren && isOpen && (
          <div className="ml-3 mt-1 space-y-1">
            {route.children!.map((child) => {
              const ChildIcon = child.icon || (() => <></>);
              const isChildActive = pathname === child.path;

              return (
                <Link
                  key={child.path}
                  href={child.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`
                    flex items-center space-x-2 text-sm px-2 py-2 rounded
                    ${isChildActive
                      ? 'bg-[#ddcccc26] font-semibold text-white'
                      : 'hover:bg-white/10 text-white/80'}
                  `}
                >
                  <ChildIcon size={14} className="min-w-[16px]" />
                  {!isCollapsed && (
                    <span className="hidden md:inline">{child.name}</span>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`
        fixed top-0 left-0 h-screen z-50 transition-all duration-300 shadow-white-500
        text-white border-r border-[#ffffff3d] 
        ${isMobileOpen ? 'translate-x-0 w-50 bg-pink-950' : 'translate-x-[-100%]'}
        md:translate-x-0 ${isCollapsed ? 'md:w-20' : 'md:w-50'}
      `}
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-700 flex justify-center items-center">
        <Image
          src="/assets/images/logo2.png"
          alt="Logo"
          width={80}
          height={80}
          priority
        />
      </div>

      {/* Close button for mobile */}
      <div className="md:hidden absolute top-4 right-4">
        <button
          onClick={() => setIsMobileOpen(false)}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-all duration-200"
          aria-label="Close Sidebar"
        >
          ✕
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col mt-4 px-2 space-y-1">
        {adminRoutes.map(renderRoute)}
      </nav>
    </div>
  );
}
