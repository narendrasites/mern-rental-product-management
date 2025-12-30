'use client';

import { AiOutlinePlus } from 'react-icons/ai';

type AddButtonProps = {
  onClick?: () => void;
  label?: string;
  type?: 'button' | 'submit';
  className?: string;
};

export default function AddButton({
  onClick,
  label = 'Add',
  type = 'button',
  className = '',
}: AddButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center px-5 py-2
        overflow-hidden font-medium transition duration-300 ease-out rounded-md cursor-pointer
        group  bg-[#4d0832] text-white hover:text-white
        ${className}`}
    >
      <span
        className="absolute inset-0 w-full h-full bg-[#303F9F] transition-all duration-300 
        ease-out transform -translate-x-full group-hover:translate-x-0 "
      ></span>
      <span className="relative z-10 flex items-center gap-2">
        <AiOutlinePlus className="text-white group-hover:text-white" />
        <span className="text-[13px] font-semibold">
    {label}
  </span>
      </span>
    </button>
  );
}
