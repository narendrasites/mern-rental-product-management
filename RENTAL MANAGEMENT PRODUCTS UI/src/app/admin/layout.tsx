'use client';

import { useState } from 'react';
import AdminSidebar from '@/components/admin/layout/AdminSidebar';
import AdminNavbar from '@/components/admin/layout/AdminNavbar';

export default function TesterLayout({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);     // Sidebar collapse on desktop
  const [isMobileOpen, setIsMobileOpen] = useState(false);   // Sidebar open on mobile

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background Layer */}
      <div className="absolute inset-0 z-0 bg-black bg-[url('/assets/images/Vector.png')] 
        bg-cover bg-no-repeat bg-center" />

      {/* Sidebar */}
      <AdminSidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main content */}
      <div
        className={`
          relative z-40 flex-1 transition-all duration-300 min-h-screen 
          ${isMobileOpen ? '' : ''}
          ${isCollapsed ? 'md:ml-0' : 'md:ml-50'} ml-0
        `}
      >
        <AdminNavbar
          setIsMobileOpen={setIsMobileOpen}
          isSidebarOpen={!isCollapsed}
        />

        <main className="p-4 pt-[100px]">{children}</main>
      </div>
    </div>
  );
}
