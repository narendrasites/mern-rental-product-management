'use client';
import React, { ReactNode } from 'react';
import clsx from 'clsx';

interface LabelProps {
  children: ReactNode;
}

export default function Label({ children }: LabelProps) {
  return (
    <label className={clsx("block text-sm font-medium mb-1 text-white")}>
      {children}
    </label>
  );
}
