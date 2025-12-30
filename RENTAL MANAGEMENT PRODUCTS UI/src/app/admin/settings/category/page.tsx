"use client";

import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { FiEdit, FiTrash, FiPlus } from "react-icons/fi";
import { Table, Column } from "@/components/shared/ui/table/ReuseTable";
import ConfirmModal from "@/components/shared/ui/modal/ConfirmModal";
import useRequest from "@/hooks/useRequest";

type Category = {
  _id: string;
  name: string;
  description?: string | null;
  parent_id?: string | null;
  status?: boolean;
  parent?: { _id: string; name: string } | null;
};

export default function AdminCategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null
  );
  const [pageLoading, setPageLoading] = useState(false);

  const { execute: apiRequest } = useRequest();

  // Form
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formStatus, setFormStatus] = useState(true);
  const [selectedParent, setSelectedParent] = useState<string>("none");
  const [modalBusy, setModalBusy] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 7;
  const totalPages = Math.ceil(categories.length / rowsPerPage);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return categories.slice(start, start + rowsPerPage);
  }, [categories, currentPage]);

  const normalizeCategories = (res: any): Category[] => {
    const list =
      res?.data?.categories ?? res?.categories ?? res?.data ?? res ?? [];

    return (Array.isArray(list) ? list : []).map((c: any) => ({
      _id: c._id || c.id,
      name: c.name,
      description: c.description ?? null,
      parent_id: c.parentCategory?._id || c.parentCategory || null,
      status: typeof c.status === "boolean" ? c.status : true,
      parent: c.parentCategory ?? null,
    }));
  };

  const loadCategories = async () => {
    try {
      setPageLoading(true);
      const res = await apiRequest({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/category/list`,
      });

      const list = normalizeCategories(res);
      setCategories(list);
    } catch {
      toast.error("Failed to fetch categories");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAddModal = () => {
    setIsEditMode(false);
    setEditCategory(null);
    setFormName("");
    setFormDescription("");
    setFormStatus(true);
    setSelectedParent("none");
    setShowModal(true);
  };

  const openEditModal = (cat: Category) => {
    setIsEditMode(true);
    setEditCategory(cat);
    setFormName(cat.name);
    setFormDescription(cat.description || "");
    setFormStatus(cat.status ?? true);
    setSelectedParent(cat.parent_id ?? "none");
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!formName.trim()) return toast.error("Category name required!");

    if (isEditMode && selectedParent === editCategory?._id) {
      return toast.error("Parent cannot be itself!");
    }

    const payload: any = {
      name: formName.trim(),
      description: formDescription.trim() || null,
      parentCategory: selectedParent !== "none" ? selectedParent : null,
      status: formStatus,
    };

    const method = isEditMode ? "PUT" : "POST";
    const url = isEditMode
      ? `${process.env.NEXT_PUBLIC_API_URL}/category/edit/${editCategory?._id}`
      : `${process.env.NEXT_PUBLIC_API_URL}/category/add`;

    try {
      setModalBusy(true);
      const res = await apiRequest({ url, method, data: payload });
      await new Promise((r) => setTimeout(r, 3000));

      toast.success(res?.message || "Success!");
      await loadCategories();
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed!");
    } finally {
      setModalBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    setConfirmOpen(false);
    setPageLoading(true);

    try {
      const res = await apiRequest({
        method: "DELETE",
        url: `${process.env.NEXT_PUBLIC_API_URL}/category/delete/${categoryToDelete._id}`,
      });

      toast.success(res?.message || "Deleted Successfully!");
      await loadCategories();
    } catch {
      toast.error("Delete failed!");
    } finally {
      setPageLoading(false);
      setCategoryToDelete(null);
    }
  };

  const flatCategoryOptions = (cats: Category[]) =>
    cats.map((c) => ({ _id: c._id, name: c.name }));

  const columns: Column<Category>[] = [
    {
      header: "Category",
      accessor: "name",
      cell: (value: any) => {
        let displayValue = "";

        if (typeof value === "string" || typeof value === "boolean") {
          displayValue = value.toString();
        } else if (value && typeof value === "object" && "name" in value) {
          displayValue = value.name;
        }

        return <strong>{displayValue}</strong>;
      },
    },
    {
      header: "Description",
      accessor: "description",
      cell: (value: any) => {
        let displayValue = "";

        if (typeof value === "string" || typeof value === "boolean") {
          displayValue = value.toString();
        } else if (value && typeof value === "object" && "name" in value) {
          displayValue = value.name;
        } else if (value == null) {
          displayValue = "-";
        }

        return <span>{displayValue}</span>;
      },
    },

    {
      header: "Parent Category",
      accessor: "parent_id",
      cell: (_val, item) => item.parent?.name || "-",
    },
    {
      header: "Status",
      accessor: "status",
      cell: (val) => (
        <span
          className={`px-2 py-1 text-xs rounded-md ${
            val ? "bg-green-200 text-green-700" : "bg-red-200 text-red-700"
          }`}
        >
          {val ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      header: "Actions",
      accessor: "_id",
      cell: (_val, item) => (
        <div className="flex justify-end gap-2">
          <button
            onClick={() => openEditModal(item)}
            className="text-blue-600 hover:text-blue-800"
          >
            <FiEdit size={18} />
          </button>
          <button
            onClick={() => {
              setCategoryToDelete(item);
              setConfirmOpen(true);
            }}
            className="text-red-600 hover:text-red-800"
          >
            <FiTrash size={18} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="relative p-4 w-full bg-white rounded-md shadow-sm">
      {pageLoading && (
        <div className="absolute inset-0 bg-white/70 flex justify-center items-center z-50">
          <div className="animate-spin rounded-full w-10 h-10 border-4 border-fuchsia-600 border-t-transparent" />
        </div>
      )}

      <div className="flex justify-between mb-4">
        <button
          onClick={openAddModal}
          className="flex items-center gap-1 bg-fuchsia-700 hover:bg-fuchsia-800 text-white px-3 py-1 rounded"
        >
          <FiPlus size={18} /> Add Category
        </button>
      </div>

      <Table
        title="Categories"
        data={paginatedData}
        columns={columns}
        rowKey="_id"
      />

      {/* Pagination */}
      <div className="flex justify-center gap-3 mt-4">
        <button
          disabled={currentPage === 1}
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={() => setCurrentPage((p) => p - 1)}
        >
          Prev
        </button>
        <span className="font-semibold">
          {currentPage} / {totalPages || 1}
        </span>
        <button
          disabled={currentPage === totalPages}
          className="px-3 py-1 border rounded disabled:opacity-50"
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-start pt-16 z-50">
          <div className="bg-white w-full max-w-lg p-6 rounded-lg">
            <h3 className="text-lg font-bold mb-4">
              {isEditMode ? "Edit Category" : "Add Category"}
            </h3>

            <input
              type="text"
              className="w-full border p-2 rounded mb-3"
              placeholder="Category Name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />

            <textarea
              className="w-full border p-2 rounded mb-3"
              placeholder="Description"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />

            <label className="flex items-center gap-2 mb-3">
              <input
                type="checkbox"
                checked={formStatus}
                onChange={(e) => setFormStatus(e.target.checked)}
              />
              Active
            </label>

            <label className="block mb-2">Assign Parent Category</label>
            <select
              value={selectedParent}
              onChange={(e) => setSelectedParent(e.target.value)}
              className="w-full border p-2 rounded mb-3"
            >
              <option value="none">Main Category</option>
              {flatCategoryOptions(categories).map((cat) => (
                <option
                  key={cat._id}
                  value={cat._id}
                  disabled={editCategory?._id === cat._id}
                >
                  {cat.name}
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 border rounded"
                onClick={() => setShowModal(false)}
                disabled={modalBusy}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-fuchsia-700 text-white rounded flex items-center gap-2"
                disabled={modalBusy}
                onClick={handleSubmit}
              >
                {modalBusy ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Saving...
                  </>
                ) : isEditMode ? (
                  "Update"
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Category?"
        description="Subcategories will also be removed!"
        confirmText="Delete"
        type="danger"
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
