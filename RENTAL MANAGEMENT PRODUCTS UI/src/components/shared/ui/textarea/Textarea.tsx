'use client';
import React from 'react';
import clsx from 'clsx';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'personal';
  placeholder?: string;
  rows?: number;
}

export default function Textarea({
  variant = 'default',
  className,
  placeholder,
  rows = 3,
  ...props
}: TextareaProps) {
  return (
    <textarea
      placeholder={placeholder ?? ''}
      rows={rows}
      className={clsx(
        'w-full p-2 border rounded focus:outline-none focus:ring-0 text-white col-span-12', // 👈 yaha lagao
        variant === 'personal' && 'border-gray-300 focus:ring-gray-300',
        variant === 'default' && 'border-gray-300 focus:ring-gray-300',
        className
      )}
      {...props}
    />
  );
}
