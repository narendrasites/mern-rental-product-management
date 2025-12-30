'use client';

import React from 'react';

// ✅ Export type
export type CheckboxItem = {
  id: string;
  label: string;
  color: 'red' | 'green' | 'blue' | 'amber' | 'teal';
  defaultChecked?: boolean;
};

type Props = {
  items: CheckboxItem[];
  labelColor?: string;
};

const colorClassMap: Record<CheckboxItem['color'], string> = {
  red: 'checked:bg-red-600 checked:border-red-600',
  green: 'checked:bg-green-600 checked:border-green-600',
  blue: 'checked:bg-blue-600 checked:border-blue-600',
  amber: 'checked:bg-amber-600 checked:border-amber-600',
  teal: 'checked:bg-teal-600 checked:border-teal-600',
};

export default function Checkboxs({ items, labelColor }: Props) {
  return (
    <div className="flex flex-wrap gap-4">
      {items.map((item) => (
        <label
          key={item.id}
          htmlFor={item.id}
          className="flex items-center gap-2 cursor-pointer relative"
        >
          <div className="relative">
            <input
              type="checkbox"
              id={item.id}
              defaultChecked={item.defaultChecked}
              className={`peer h-5 w-5 appearance-none rounded border border-slate-300 ${colorClassMap[item.color]} shadow hover:shadow-md cursor-pointer`}
            />
            <span className="absolute top-[10px] left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 text-white text-sm font-bold">
              ✓
            </span>
          </div>
          <span className={`text-sm font-medium ${labelColor || 'text-gray-700'}`}>
            {item.label}
          </span>
        </label>
      ))}
    </div>
  );
}
