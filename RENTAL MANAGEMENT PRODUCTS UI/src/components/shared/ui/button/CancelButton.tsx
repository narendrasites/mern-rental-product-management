'use client';

type CancelButtonProps = {
  onClick?: () => void;
  label?: string;
};

export default function CancelButton({ onClick, label = "Cancel" }: CancelButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative inline-flex items-center justify-center px-3 py-2 
        overflow-hidden font-medium bg-[#b61a1a] text-[#fff] transition duration-300 
        ease-out  rounded-md shadow-md group hover:text-[#000] hover:border-gray-800 
        cursor-pointer"
    >
      <span
        className="absolute inset-0 w-full h-full bg-gray-300 transition-all duration-300 
          ease-out transform -translate-x-full group-hover:translate-x-0"
      ></span>
      <span className="relative z-10">{label}</span>
    </button>
  );
}
