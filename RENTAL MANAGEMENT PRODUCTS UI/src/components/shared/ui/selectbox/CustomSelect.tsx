'use client';

import React, { useState } from 'react';
import { FiChevronUp, FiChevronDown } from 'react-icons/fi';

type CustomSelectProps = {
  title?: string;
  icon?: React.ReactNode;
  options: string[];
  placeholder?: string;
  placeholderClassName?: string; // fallback
  selectedClassName?: string;        // new prop
  placeholderColor?: string;     // new prop
  className?: string;
};

export default function CustomSelect({
  title,
  icon,
  options,
  placeholderClassName = 'text-gray-400',
  selectedClassName = 'text-white',
  placeholder = 'Select...',
  className = '',
}: CustomSelectProps) {
  const [selected, setSelected] = useState<string>('');
  const [showOptions, setShowOptions] = useState<boolean>(false);

  const handleSelect = (option: string) => {
    setSelected(option);
    setShowOptions(false);
  };

  return (
    <div className={`w-full max-w-md ${className}`}>
      {title && (
        <label className="text-sm font-semibold text-dark mb-1 block">
          {title}
        </label>
      )}

      <div className="relative">
        {/* Input Box */}
        <div
          className={` p-1 flex items-center border rounded transition 
          ${selected ? 'border-[#fff]' : 'border-white'}`}
        >
          {/* Icon with Left Border */}
          {icon && (
            <div className="flex items-center px-2 text-[#fff] border-r border-gray-300 bg-white">
              {icon}
            </div>
          )}

          <input
            readOnly
            value={selected}
            placeholder={placeholder}
            onClick={() => setShowOptions(!showOptions)}
            className={`p-1 px-2 appearance-none outline-none w-full cursor-pointer bg-transparent text-[13.5px] 
    ${selected ? selectedClassName : placeholderClassName}`}
          />

          {/* Arrow Button */}
          <div className="w-8 py-1 pl-2 pr-1 border-l flex items-center border-gray-300">
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="cursor-pointer w-6 h-6 text-[#fff] text-[16px] outline-none"
            >
              {showOptions ? (
                <FiChevronUp className="w-4 h-4" />
              ) : (
                <FiChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Dropdown */}
        {showOptions && (
          <div
            className="absolute top-full mt-1 z-40 w-full rounded bg-white max-h-60 overflow-y-auto"
            style={{ boxShadow: '0 6px 18px rgba(98, 142, 255, 0.35)' }}
          >
            {options.map((option, index) => {
              const isSelected = selected === option;

              return (
                <div
                  key={index}
                  onClick={() => handleSelect(option)}
                  className={`cursor-pointer w-full border-b border-gray-200 
                    ${isSelected ? 'bg-[#273878] text-white' : 'hover:bg-[#273878] hover:text-white'}`}
                >
                  <div
                    className={`flex items-center p-2 pl-3 border-l-2 text-[14px] ${isSelected
                        ? 'border-amber-400'
                        : 'border-transparent hover:border-amber-400'
                      }`}
                  >
                    <div className="mx-2 leading-6">{option}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
