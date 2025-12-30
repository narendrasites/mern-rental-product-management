'use client';
import { MdModeEdit } from "react-icons/md";

type EditButtonProps = {
  onClick?: () => void;
  label?: string; // optional
  type?: 'button' | 'submit';
  className?: string;
  iconColor?: string;       // 👉 icon ka normal color
  iconHoverColor?: string;  // 👉 hover pe icon ka color
};

export default function EditButton({
  onClick,
  label,
  type = 'button',
  className = '',
  iconColor = 'text-blue-700',       // default blue
  iconHoverColor = 'group-hover:text-white', // default hover white
}: EditButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center px-2 py-2
        overflow-hidden font-medium transition duration-300 ease-out rounded-md cursor-pointer
        group bg-[#303f9f21] text-white hover:text-white
        ${className}`}
    >
      <span
        className="absolute inset-0 w-full h-full bg-[#17084d] transition-all duration-300 
        ease-out transform -translate-x-full group-hover:translate-x-0 "
      ></span>
      <span className="relative z-0 flex items-center gap-1">
        {/* 👉 icon color props se control */}
        <MdModeEdit className={`${iconColor} ${iconHoverColor}`} fontSize={18} />
        {label && (
          <span className="text-[13px] font-semibold">{label}</span>
        )}
      </span>
    </button>
  );
}
