'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { FiAlertCircle } from 'react-icons/fi';

export type Column<T> = {
  header: string;
  accessor: keyof T;
  sortable?: boolean;
  cell?: (value: T[keyof T], row: T) => React.ReactNode;
};

type TableProps<T extends Record<string, any>> = {
  title?: string;
  data: T[];
  align?: "left" | "center" | "right";
  columns: Column<T>[];
  actions?: (row: T) => React.ReactNode;
  searchable?: boolean;
  exportable?: boolean;
  rowKey?: keyof T; // Optional unique key for rows (used for selection keys)
  onSelectionChange?: (selectedRows: T[]) => void;
};

function escapeCSV(value: any): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function Table<T extends Record<string, any>>({
  title = "Table Title",
  data,
  columns,
  actions,
  searchable = true,
  exportable = false,
  rowKey,
  onSelectionChange,
}: TableProps<T>) {
  // --- Local states ---
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());

  // --- Filter data by search term ---
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;

    return data.filter((row) =>
      Object.values(row).some((val) =>
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  // --- Sort filtered data ---
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;

    return [...filteredData].sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
      }

      return sortConfig.direction === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
  }, [filteredData, sortConfig]);

  // --- Get unique row id for selection ---
  const getRowId = (row: T, index: number): string | number =>
    rowKey ? row[rowKey] ?? index : index;

  // --- Toggle single row selection ---
  const toggleSelect = (id: string | number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // --- CSV export handler ---
  const handleExport = () => {
    const rows = [columns.map((c) => escapeCSV(c.header)).join(',')];
    sortedData.forEach((row) => {
      const csvRow = columns.map((c) => escapeCSV(row[c.accessor])).join(',');
      rows.push(csvRow);
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'table_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Notify parent about selection changes ---
  useEffect(() => {
    if (onSelectionChange) {
      const selectedRows = data.filter((row, i) =>
        selected.has(getRowId(row, i))
      );
      onSelectionChange(selectedRows);
    }
  }, [selected, data, rowKey, onSelectionChange]);


  return (
    <div className="w-full bg-white p-0 rounded-md">
      {/* <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        
        {searchable && (
          <input
            className="px-3 py-2 border border-gray-300 rounded max-w-xs w-full
             bg-transparent text-gray-500 placeholder-gray-400
             focus:outline-none focus:ring-0 focus:border-gray-300
             text-sm"
            placeholder="Search..."
            value={searchTerm}
            aria-label="Search table"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        )}

        {exportable && (
          <button
            onClick={handleExport}
            className="bg-white text-indigo-700 border border-indigo-700 px-4 py-1
             rounded-full text-sm font-semibold cursor-pointer"
            aria-label="Export table as CSV"
          >
            Export CSV
          </button>
        )}
      </div> */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        {/* Left Side - Title */}
        <h2 className="text-xl font-semibold text-fuchsia-950">{title}</h2>

        {/* Right Side - Search + Export */}
        <div className="flex items-center gap-2 flex-wrap">
          {searchable && (
            <input
              className="px-3 py-2 border border-gray-300 rounded max-w-xs w-full
             bg-transparent text-gray-600 placeholder-gray-400
             focus:outline-none focus:ring-0 focus:border-gray-300
             text-sm"
              placeholder="Search..."
              value={searchTerm}
              aria-label="Search table"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          )}

          {exportable && (
            <button
              onClick={handleExport}
              className="bg-white text-indigo-700 border border-indigo-700 px-4 py-1
             rounded-full text-sm font-semibold cursor-pointer"
              aria-label="Export table as CSV"
            >
              Export CSV
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto rounded">
        <table className="min-w-full text-sm ">
          <thead className="bg-gray-100 text-gray-700 whitespace-nowrap">
            <tr>
              {/* Optional: Selection checkbox for "select all" can be added here if needed */}

              {columns.map((col) => (
                <th
                  key={String(col.accessor)}
                  onClick={() =>
                    col.sortable &&
                    setSortConfig((prev) => {
                      const isAsc =
                        prev?.key === col.accessor && prev.direction === 'asc';
                      return {
                        key: col.accessor,
                        direction: isAsc ? 'desc' : 'asc',
                      };
                    })
                  }
                  //   className={`px-4 py-2 cursor-pointer select-none text-left ${
                  //     col.sortable ? 'hover:underline' : ''
                  //   }`}
                  //   aria-label={`Sort by ${col.header}`}
                  // >
                  className={`px-4 py-2 cursor-pointer select-none ${col.accessor === "actions" ? "!text-right w-10" : "text-left"
                    } ${col.sortable ? 'hover:underline' : ''}`}
                  aria-label={`Sort by ${col.header}`}
                >
                  {col.header}
                  {col.sortable &&
                    (sortConfig?.key === col.accessor
                      ? sortConfig.direction === 'asc'
                        ? ' ↑'
                        : ' ↓'
                      : ' ⇅')}
                </th>
              ))}
              {actions && <th className="!px-2 py-2 !text-right ">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {sortedData.length > 0 ? (
              sortedData.map((row, idx) => {
                const id = getRowId(row, idx);
                return (
                  <tr key={String(id)} className="hover:bg-gray-50 border-b border-gray-200">
                    {/* Optional: Checkbox per row for selection */}

                    {columns.map((col) => (
                      <td key={String(col.accessor)} className="px-4 py-2">
                        {col.cell
                          ? col.cell(row[col.accessor], row)
                          : String(row[col.accessor])}
                      </td>
                    ))}
                    {actions && <td className="px-4 py-2">{actions(row)}</td>}
                  </tr>
                );
              })
            ) : (
              <tr className="bg-gray-100">
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="p-14 text-center"
                >
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <FiAlertCircle className="text-4xl mb-2" />
                    <span className="text-lg font-medium">No data found.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
