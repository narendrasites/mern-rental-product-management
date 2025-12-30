'use client';
import React from 'react';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'personal';
  placeholder?: string;
  colSpan?: number; // 👈 col-span control
}

export default function Input({
  variant = 'default',
  className,
  placeholder,
  colSpan = 12, // default 12
  ...props
}: InputProps) {
  return (
    <input
      placeholder={placeholder ?? ''}
      className={clsx(
        `w-full p-2 border rounded focus:outline-none focus:ring-0 text-white mb-3 col-span-${colSpan}`, // 👈 col-span applied
        variant === 'personal' && 'border-gray-300 focus:ring-gray-300',
        variant === 'default' && 'border-gray-300 focus:ring-gray-300',
        className
      )}
      {...props}
    />
  );
}
