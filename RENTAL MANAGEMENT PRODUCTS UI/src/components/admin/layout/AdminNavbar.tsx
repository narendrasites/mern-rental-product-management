"use client";

import { useEffect, useRef, useState } from "react";
import Breadcrumbs from "@/components/shared/ui/breadcrumb/Breadcrumbs";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { HiMenuAlt2 } from "react-icons/hi";
import { IoClose, IoSettingsOutline } from "react-icons/io5";
import { FaRegUserCircle } from "react-icons/fa";
import { IoMdLogOut } from "react-icons/io";
import ConfirmModal from "@/components/shared/ui/modal/ConfirmModal";
import useRequest from "@/hooks/useRequest";
import { clearAuth, getRole, getUsername } from "@/lib/auth";
import { toast } from "sonner";



export default function AdminNavbar({
  setIsMobileOpen,
  isSidebarOpen,
}: {
  setIsMobileOpen: (val: boolean) => void;
  isSidebarOpen: boolean;
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);

  const { execute, isLoading } = useRequest();
  const [username, setUsername] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setUsername(getUsername());
    setRole(getRole());
  }, []);
  // Detect outside click for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll background toggle
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Detect mobile screen
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 991);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    await execute({
      method: "POST",
      url: `${process.env.NEXT_PUBLIC_API_URL}/admin/logout`,
      withToast: false,
      onSuccess: (res) => {
        const { success, message } = res;

        if (success) {
          toast.success(message || "Logout successful ");

          // Clear all stored auth data
          clearAuth();

          //  Redirect after 5 seconds
          setTimeout(() => {
            router.replace("/admin/auth/login");
          }, 5000);
        } else {
          toast.error("Unexpected response from server.");
        }
      },
      onError: (err) => {
        const errMsg =
          err?.response?.data?.message || "Logout failed. Please try again.";
        toast.error(errMsg);
        console.error("Logout failed:", err);
      },
    });
  };

  return (
    <>
      <header
        className={`fixed top-0 z-10 w-full px-4 py-3 transition-colors duration-300
        ${isScrolled ? "bg-[#530e55]" : "bg-transparent"}
        ${!isMobile && isSidebarOpen ? "md:ml-0" : "ml-0"}
      `}
      >
        <div className="w-full relative flex items-center justify-between gap-4 h-[40px] sm:h-[80px]">
          {/* Left: Menu + Breadcrumbs */}
          <div className="flex items-center gap-3">
            {/* Mobile Menu */}
            <button
              className="md:hidden"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open Sidebar"
            >
              <HiMenuAlt2 size={24} className="text-white" />
            </button>
            <Breadcrumbs className="text-white lg:block md:block sm:block hidden" />
          </div>

          {/* Center: Desktop Search */}

          {/* Right: Profile + Mobile Search */}
          <div className="flex items-center gap-3 absolute right-[0px] md:right-[200px] lg:right-[237px] sm:right-0  ">
            {/* Create Invoice Bill Button */}
            <Link
              href="/admin/invoice/create"
              className="hidden md:flex items-center gap-2 bg-white text-[#530e55]
  px-4 py-2 rounded-full font-medium text-sm shadow hover:bg-fuchsia-200 
  transition cursor-pointer"
            >
              Create Invoice Bill
            </Link>

            {/* Profile Dropdown */}
            <div ref={dropdownRef} className="relative ">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <Image
                  src="/assets/images/user0.jpg"
                  alt="User"
                  width={40}
                  height={40}
                  className="rounded-full"
                />

                <div className="hidden md:flex flex-col text-left">
                  <span className="text-sm font-bold text-white">
                    {username || "Guest"}
                  </span>
                  <span className="text-xs text-white">{role || ""}</span>
                </div>
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-md z-50 py-2 border border-gray-200">
                  <Link href="/admin/profile">
                    <button
                      onClick={() => setShowProfile(false)}
                      className="flex items-center w-full px-4 py-2 hover:bg-gray-100 text-gray-700 text-sm"
                    >
                      <FaRegUserCircle className="mr-2" /> Profile
                    </button>
                  </Link>
                  <button
                    onClick={() => setShowProfile(false)}
                    className="flex items-center w-full px-4 py-2 hover:bg-gray-100 text-gray-700 text-sm"
                  >
                    <IoSettingsOutline className="mr-2" /> Settings
                  </button>
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="flex items-center w-full px-4 py-2 hover:bg-gray-100 text-gray-700 text-sm"
                  >
                    <IoMdLogOut className="mr-2" /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Search Icon */}
            <button
              className="lg:hidden"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open Search"
            >
              <FiSearch size={22} className="text-white" />
            </button>
          </div>
        </div>
        <Breadcrumbs className="text-white lg:hidden md:hidden sm:hidden" />
      </header>

      {/* Mobile search modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 h-[100px] bg-white bg-opacity-95 flex items-start pt-5 px-4">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-3 text-lg border border-gray-300 rounded-full
                focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-500"
              autoFocus
            />
            <FiSearch
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
              size={20}
            />
            <button
              className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500"
              onClick={() => setIsSearchOpen(false)}
            >
              <IoClose size={24} />
            </button>
          </div>
        </div>
      )}
      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => !isLoading && setShowConfirm(false)}
        onConfirm={handleLogout}
        title="Logout Confirmation"
        description="Are you sure you want to logout?"
        confirmText="Yes, Logout"
        cancelText="Cancel"
        type="warning"
        isLoading={isLoading}
      />
    </>
  );
}
