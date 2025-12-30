'use client';

import React from 'react';

interface MoreFiltersProps {
  label?: string;
  icon?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const MoreFilters: React.FC<MoreFiltersProps> = ({
  label = 'More Filters',
  icon,
  className = '',
  onClick,
}) => {
  return (
    // transition-all duration-200
    //       hover:shadow-md
    <div
      className={`relative w-full ${className}`}
      onClick={onClick}
    >
      <div
        className={`
          cursor-pointer
          flex items-center gap-2 
          w-full px-3 p-1 
          border border-gray-300 
          rounded-md 
          bg-white 
          text-gray-500 
           text-[13.5px]
          h-[41px]
          focus-within:ring-2 focus-within:ring-blue-500 
          
        `}
      >
        {icon && <span className="text-gray-500 text-lg">{icon}</span>}
        <span className="flex-1 truncate">{label}</span>
      </div>
    </div>
  );
};

export default MoreFilters;
