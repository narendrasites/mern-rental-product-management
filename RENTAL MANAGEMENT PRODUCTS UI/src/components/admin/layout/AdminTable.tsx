'use client';
import { useState, useRef, useEffect } from 'react';
import { BsThreeDotsVertical } from 'react-icons/bs';

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function AdminTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [menuPosition, setMenuPosition] = useState<'top' | 'bottom'>('bottom');

  const menuRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // 👇 Static Users List
  const users: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
    { id: 3, name: 'Alex Johnson', email: 'alex@example.com', role: 'Manager' },
    { id: 4, name: 'Maria Garcia', email: 'maria@example.com', role: 'Editor' },
    { id: 5, name: 'David Lee', email: 'david@example.com', role: 'Viewer' },
  ];

  const usersPerPage = 2;
  const totalPages = Math.ceil(users.length / usersPerPage);
  const start = (currentPage - 1) * usersPerPage;
  const end = start + usersPerPage;
  const currentUsers = users.slice(start, end);

  const handleToggleMenu = (id: number) => {
    const button = buttonRefs.current[id];
    if (button) {
      const rect = button.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setMenuPosition(spaceBelow < 100 && spaceAbove > 100 ? 'top' : 'bottom');
    }
    setOpenMenuId(prev => (prev === id ? null : id));
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (
      menuRef.current &&
      !menuRef.current.contains(e.target as Node) &&
      !Object.values(buttonRefs.current).some(ref => ref?.contains(e.target as Node))
    ) {
      setOpenMenuId(null);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="bg-white p-4 rounded-xl overflow-auto">
      <table className="min-w-full text-sm text-left">
        <thead className="bg-gray-100 text-black uppercase text-xs">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentUsers.map(user => (
            <tr key={user.id} className="border-b
             border-gray-300
              text-gray-600 font-semibold">
              <td className="px-4 py-3">{user.name}</td>
              <td className="px-4 py-3">{user.email}</td>
              <td className="px-4 py-3">{user.role}</td>
              <td className="px-4 py-3 text-center relative">
                <button
                  // ref={el => (buttonRefs.current[user.id] = el)}
                  onClick={() => handleToggleMenu(user.id)}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <BsThreeDotsVertical className="text-gray-600" />
                </button>

                {openMenuId === user.id && (
                  <div
                    ref={menuRef}
                    className={`absolute right-0 ${
                      menuPosition === 'top' ? 'bottom-10' : 'top-10'
                    } w-32 bg-white border border-gray-200 rounded shadow z-50`}
                  >
                    <button className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-gray-700">
                      Edit
                    </button>
                    <button className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600">
                      Delete
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <p className="text-sm text-gray-500">
          Page {currentPage} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 border rounded text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 border rounded text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
