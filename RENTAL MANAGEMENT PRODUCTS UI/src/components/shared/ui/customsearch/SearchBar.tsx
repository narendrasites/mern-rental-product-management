'use client';

import React from 'react';

interface SearchBarProps {
  placeholder?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search...',
  iconLeft,
  iconRight,
  className = '',
  value,
  onChange,
  onSubmit,
}) => {
  return (
    <form
      onSubmit={onSubmit}
      className={`relative flex items-center w-full ${className}`}
    >
      {iconLeft && (
        <span className="absolute left-3 text-gray-500 text-lg">
          {iconLeft}
        </span>
      )}

      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`
          w-full pl-10 pr-10 py-2 rounded-lg 
          focus:outline-none focus:ring-0 
          text-sm 
          placeholder-white text-white bg-transparent
        `}
      />

      {iconRight && (
        <button
          type="submit"
          className="absolute right-3 text-gray-500 hover:text-black"
        >
          {iconRight}
        </button>
      )}
    </form>
  );
};

export default SearchBar;
