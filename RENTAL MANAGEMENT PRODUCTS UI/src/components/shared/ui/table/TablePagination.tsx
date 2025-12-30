'use client'

import React from 'react'

type Props = {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function TablePagination({ currentPage, totalPages, onPageChange }: Props) {
  return (
    <div className="flex justify-end mt-4 gap-2">
      <button
        className="px-4 py-2 border rounded-md text-sm font-medium cursor-pointer
               text-white bg-[#4d0832] hover:bg-[#303F9F] 
               disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Prev
      </button>

      <span className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-md">
        {`Page ${currentPage} of ${totalPages}`}
      </span>

      <button
        className="px-4 py-2 border rounded-md text-sm font-medium cursor-pointer
               text-white bg-[#4d0832] hover:bg-[#303F9F] 
               disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Next
      </button>
    </div>

  )
}
