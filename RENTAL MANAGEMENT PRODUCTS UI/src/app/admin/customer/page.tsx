"use client";

import { useState, useEffect } from "react";
import { AiOutlineLoading3Quarters, AiOutlineSearch } from "react-icons/ai";
import { toast } from "sonner";
import useRequest from "@/hooks/useRequest";
import ConfirmModal from "@/components/shared/ui/modal/ConfirmModal";

type Customer = {
  _id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  address: string;
  status: boolean;
};

export default function AdminCustomerPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [modalLoading, setModalLoading] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const { execute: apiCall } = useRequest();

  const customersPerPage = 5;

  const [newCustomer, setNewCustomer] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
    address: "",
  });

  const [editCustomer, setEditCustomer] = useState<any>(null);

  // Load Customers
  const loadCustomers = async () => {
    setLoadingCustomers(true);
    await apiCall({
      method: "GET",
      url: `${process.env.NEXT_PUBLIC_API_URL}/customer/list`,
      onSuccess: (res: any) => {
        setCustomers(res?.customers || []);
        setLoadingCustomers(false);
      },
      onError: () => {
        toast.error("Failed to load customers");
        setLoadingCustomers(false);
      },
    });
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Add Customer
  const handleAddCustomer = async () => {
    setModalLoading(true);

    await apiCall({
      method: "POST",
      url: `${process.env.NEXT_PUBLIC_API_URL}/customer/add`,
      data: newCustomer,
      onSuccess: (res) => {
        setTimeout(() => {
          toast.success(res?.message || "Customer added successfully");
          setShowAddModal(false);
          setModalLoading(false);
          setNewCustomer({
            fullName: "",
            email: "",
            contactNumber: "",
            address: "",
          });
          loadCustomers();
        }, 3000);
      },
      onError: () => {
        setModalLoading(false);
        toast.error("Failed to add customer");
      },
    });
  };

  // Open Edit Modal
  const openEditModal = (customer: Customer) => {
    setEditCustomer({ ...customer });
    setShowEditModal(true);
  };

  // Edit Customer
  const handleUpdateCustomer = async () => {
    setModalLoading(true);

    await apiCall({
      method: "PUT",
      url: `${process.env.NEXT_PUBLIC_API_URL}/customer/edit/${editCustomer._id}`,
      data: editCustomer,
      onSuccess: (res) => {
        setTimeout(() => {
          toast.success(res?.message || "Customer updated!");
          setShowEditModal(false);
          setModalLoading(false);
          loadCustomers();
        }, 3000);
      },
      onError: () => {
        setModalLoading(false);
        toast.error("Update failed");
      },
    });
  };

  // Delete Customer
  const handleDeleteCustomer = async () => {
    if (!selectedCustomer) return;
    setModalLoading(true);

    await apiCall({
      method: "DELETE",
      url: `${process.env.NEXT_PUBLIC_API_URL}/customer/delete/${selectedCustomer._id}`,
      onSuccess: (res) => {
        setTimeout(() => {
          toast.success(res?.message || "Deleted!");
          setShowDeleteConfirm(false);
          setModalLoading(false);
          setSelectedCustomer(null);
          loadCustomers();
        }, 3000);
      },
      onError: () => {
        setModalLoading(false);
        toast.error("Delete failed");
      },
    });
  };

  // Pagination + Search
  const filtered = customers.filter((c) =>
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / customersPerPage);
  const currentData = filtered.slice(
    (currentPage - 1) * customersPerPage,
    currentPage * customersPerPage
  );

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Customer Management</h2>

        <div className="flex items-center gap-3">
          <div className="relative">
            <AiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white" />
            <input
              type="text"
              placeholder="Search Customer"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 pr-4 py-2 rounded bg-gray-800 text-white"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#530e55] text-white rounded"
          >
            + Add Customer
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl p-6 shadow-md overflow-x-auto">
        {loadingCustomers ? (
          <div className="flex justify-center py-10">
            <AiOutlineLoading3Quarters className="animate-spin text-3xl" />
          </div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-200">
              <tr>
                <th className="px-4 py-2">Full Name</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">Phone</th>
                <th className="px-4 py-2">Address</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {currentData.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3">{c.fullName}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.contactNumber}</td>
                  <td className="px-4 py-3">{c.address}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        c.status
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {c.status ? "Active" : "Blocked"}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(c)}
                      className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCustomer(c);
                        setShowDeleteConfirm(true);
                      }}
                      className="px-2 py-1 rounded bg-red-100 text-red-700 text-xs font-bold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        <div className="flex justify-center mt-6 gap-1">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-1 bg-gray-200 rounded"
          >
            &lt;
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setCurrentPage(p)}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                p === currentPage
                  ? "bg-[#530e55] text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {p}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 bg-gray-200 rounded"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <Modal
          title="Add Customer"
          data={newCustomer}
          setData={setNewCustomer}
          loading={modalLoading}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddCustomer}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && editCustomer && (
        <Modal
          title="Edit Customer"
          data={editCustomer}
          setData={setEditCustomer}
          loading={modalLoading}
          onClose={() => setShowEditModal(false)}
          onSubmit={handleUpdateCustomer}
        />
      )}

      {/* Delete Modal */}
      {showDeleteConfirm && selectedCustomer && (
        <ConfirmModal
          isOpen={showDeleteConfirm}
          title="Delete Customer"
          description={`Are you sure to delete "${selectedCustomer.fullName}"?`}
          onClose={() => !modalLoading && setShowDeleteConfirm(false)}
          onConfirm={() => !modalLoading && handleDeleteCustomer()}
          confirmText={
            modalLoading ? (
              <AiOutlineLoading3Quarters className="animate-spin" size={14} />
            ) : (
              "Yes, Delete"
            )
          }
          cancelText="Cancel"
          type="danger"
        />
      )}
    </div>
  );
}

// Reusable Modal Component
const Modal = ({ title, data, setData, loading, onClose, onSubmit }: any) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 max-w-md space-y-3">
      <h3 className="text-lg font-bold">{title}</h3>

      <input
        type="text"
        value={data.fullName}
        placeholder="Full Name"
        onChange={(e) => setData({ ...data, fullName: e.target.value })}
        className="w-full p-2 border rounded"
      />

      <input
        type="email"
        placeholder="Email"
        value={data.email}
        onChange={(e) => setData({ ...data, email: e.target.value })}
        className="w-full p-2 border rounded"
      />

      <input
        type="text"
        placeholder="Phone"
        value={data.contactNumber}
        onChange={(e) => setData({ ...data, contactNumber: e.target.value })}
        className="w-full p-2 border rounded"
      />

      <textarea
        placeholder="Address"
        value={data.address}
        onChange={(e) => setData({ ...data, address: e.target.value })}
        className="w-full p-2 border rounded"
      />

      <div className="flex justify-end gap-3">
        <button
          disabled={loading}
          onClick={onClose}
          className="px-4 py-2 border rounded"
        >
          Cancel
        </button>

        <button
          disabled={loading}
          onClick={onSubmit}
          className="px-4 py-2 bg-[#530e55] text-white rounded"
        >
          {loading ? (
            <AiOutlineLoading3Quarters className="animate-spin" size={16} />
          ) : (
            "Save"
          )}
        </button>
      </div>
    </div>
  </div>
);
