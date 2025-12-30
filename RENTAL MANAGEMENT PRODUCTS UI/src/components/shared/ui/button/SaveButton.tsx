"use client";

import { AiOutlineLoading3Quarters } from "react-icons/ai";
import React from "react";

type SaveButtonProps = {
  isSubmitting?: boolean;
  loading?: boolean; //  Added to fix the build error
  onClick?: () => void;
  label?: string;
  type?: "button" | "submit";
  className?: string;
  children?: React.ReactNode;
};

export default function SaveButton({
  isSubmitting,
  loading,
  onClick,
  label = "Save",
  type = "submit",
  className = "",
  children,
}: SaveButtonProps) {
  const finalLoading = isSubmitting ?? loading ?? false;
  //  Now both props work safely without breaking UI

  return (
    <button
      type={type}
      disabled={finalLoading}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center px-5 py-2
        overflow-hidden font-medium transition duration-300 ease-out rounded-md cursor-pointer
        group 
        ${
          finalLoading
            ? "cursor-not-allowed opacity-80 bg-gradient-to-r from-[#363e52] via-[#8740CD] to-[#580475] text-white"
            : "bg-gradient-to-r from-[#628EFF] via-[#8740CD] to-[#580475] text-white hover:text-white"
        } ${className}`}
    >
      <span
        className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#f8e804] to-[#af2d05]
          transition-all duration-300 ease-out transform -translate-x-full group-hover:translate-x-0"
      ></span>

      <span className="relative z-0 flex items-center gap-2">
        {finalLoading ? (
          <AiOutlineLoading3Quarters className="animate-spin text-white text-xl" />
        ) : (
          children || label
        )}
      </span>
    </button>
  );
}
