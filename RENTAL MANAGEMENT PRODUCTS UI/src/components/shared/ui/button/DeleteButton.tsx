'use client';
import { MdDelete } from "react-icons/md";

import { AiOutlinePlus } from 'react-icons/ai';

type AddButtonProps = {
  onClick?: () => void;
  label?: string; // optional
  type?: 'button' | 'submit';
  className?: string;
};

export default function DeleteButton({
  onClick,
  label, // default value हटाया ताकि optional रहे
  type = 'button',
  className = '',
}: AddButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center px-2 py-2
        overflow-hidden font-medium transition duration-300 ease-out rounded-md cursor-pointer
        group bg-[#ee030326]  hover:text-white
        ${className}`}
    >
      <span
        className="absolute inset-0 w-full h-full bg-[#bd3017] transition-all duration-300 
        ease-out transform -translate-x-full group-hover:translate-x-0 "
      ></span>
      <span className="relative z-10 flex items-center gap-2">
        <MdDelete className="text-red-700 group-hover:text-white" fontSize={18} />
        {label && ( // 👈 label diya h tabhi show hoga
          <span className="text-[13px] font-semibold">{label}</span>
        )}
      </span>
    </button>
  );
}
