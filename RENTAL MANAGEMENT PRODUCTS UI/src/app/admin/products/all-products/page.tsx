"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AiOutlineLoading3Quarters, AiOutlineSearch } from "react-icons/ai";
import { toast } from "sonner";
import useRequest from "@/hooks/useRequest";
import ConfirmModal from "@/components/shared/ui/modal/ConfirmModal";

type CategoryItem = {
  _id: string;
  name: string;
  parentCategory?: any | null;
};

type Product = {
  _id: string;
  name: string;
  category: string;
  subcategory: string | null;
  categoryId?: string | null;
  subcategoryId?: string | null;
  categoryName?: string | null;
  subcategoryName?: string | null;
  pricePerDay: number;
  deposit: number;
  stock: number;
  description: string;
  image: string;
  isAvailable: boolean;
};

export default function AllProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<any>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  // We will use modalLoading for add/edit/delete operations spinner
  const [newProduct, setNewProduct] = useState<any>({
    name: "",
    categoryId: "",
    subcategoryId: "",
    pricePerDay: "",
    deposit: "",
    stock: "",
    description: "",
    image: null as File | null,
  });

  const productsPerPage = 5;

  const { execute: fetchProducts, isLoading: isLoadingProducts } = useRequest();
  const { execute: callApi } = useRequest();

  // Helper: delay for at least ms milliseconds
  const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

  // Load products and normalize mapping so frontend always has categoryName/subcategoryName and ids
  const loadProducts = async () => {
    try {
      const res: any = await fetchProducts({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/product/list`,
        withToast: false,
      });

      const raw = res?.products ?? [];

      const normalized: Product[] = (Array.isArray(raw) ? raw : []).map(
        (p: any) => {
          // product may contain category/subcategory as plain string OR populated object OR may have categoryId fields
          const categoryObj =
            p.category && typeof p.category === "object" ? p.category : null;
          const subObj =
            p.subcategory && typeof p.subcategory === "object"
              ? p.subcategory
              : null;

          const categoryName =
            categoryObj?.name ||
            (typeof p.category === "string" ? p.category : "") ||
            p.categoryName ||
            "";
          const subcategoryName =
            subObj?.name ||
            (typeof p.subcategory === "string" ? p.subcategory : "") ||
            p.subcategoryName ||
            "";

          const categoryId =
            p.categoryId || categoryObj?._id || p.category?._id || "";
          const subcategoryId =
            p.subcategoryId || subObj?._id || p.subcategory?._id || "";

          return {
            _id: p._id || p.id,
            name: p.name || "",
            category:
              typeof p.category === "string" ? p.category : categoryName,
            subcategory:
              typeof p.subcategory === "string"
                ? p.subcategory
                : subcategoryName,
            categoryId,
            subcategoryId,
            categoryName,
            subcategoryName,
            pricePerDay: Number(p.pricePerDay ?? p.price ?? 0),
            deposit: Number(p.deposit ?? 0),
            stock: Number(p.stock ?? 0),
            description: p.description ?? "",
            image: p.image ?? "",
            isAvailable:
              typeof p.isAvailable === "boolean" ? p.isAvailable : true,
          } as Product;
        }
      );

      setProducts(normalized);
    } catch (err) {
      toast.error("Failed to load products");
      setProducts([]);
    }
  };

  // Load categories
  const loadCategories = async () => {
    try {
      const res: any = await callApi({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/category/list`,
        withToast: false,
      });

      // backend returns categories array (with parentCategory populated)
      const list = res?.categories || res?.data?.categories || res?.data || res;
      setCategories(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error("Failed to load categories");
      setCategories([]);
    }
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  // Utility: get children subcategories of a parent from the full categories list
  const getSubcategoriesFor = (parentId: string) => {
    return categories.filter((c) => {
      const parentRef = (c as any).parentCategory;
      if (!parentRef) return false;
      if (typeof parentRef === "object") return parentRef._id === parentId;
      return parentRef === parentId;
    });
  };

  // =============== ADD PRODUCT ====================
  const handleAddProduct = async () => {
    // Basic validation
    if (!newProduct.name?.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!newProduct.categoryId) {
      toast.error("Please select a category");
      return;
    }
    setModalLoading(true);

    try {
      const formData = new FormData();
      const chosenCategory = categories.find(
        (c) => c._id === newProduct.categoryId
      );
      const chosenSub = categories.find(
        (c) => c._id === newProduct.subcategoryId
      );

      formData.append("name", newProduct.name);
      formData.append("pricePerDay", String(newProduct.pricePerDay || 0));
      formData.append("deposit", String(newProduct.deposit || 0));
      formData.append("stock", String(newProduct.stock || 0));
      formData.append("description", newProduct.description || "");
      // Keep backward-compatible fields expected by backend:
      formData.append("category", chosenCategory ? chosenCategory.name : "");
      formData.append("subcategory", chosenSub ? chosenSub.name : "");
      // send ids as well so backend can store reference
      if (newProduct.categoryId)
        formData.append("categoryId", newProduct.categoryId);
      if (newProduct.subcategoryId)
        formData.append("subcategoryId", newProduct.subcategoryId);
      // image must be file
      if (newProduct.image) formData.append("image", newProduct.image);

      // Start API call
      const apiPromise = callApi({
        method: "POST",
        url: `${process.env.NEXT_PUBLIC_API_URL}/product/add`,
        data: formData,
        // do not set headers - useRequest handles
        withToast: false,
      });

      // ensure loader shows at least 3 seconds + wait for API
      const [apiRes] = await Promise.all([apiPromise, wait(3000)]);

      if (!apiRes) {
        setModalLoading(false);
        toast.error("Failed to add product");
        return;
      }

      await loadProducts();
      setShowAddModal(false);
      setNewProduct({
        name: "",
        categoryId: "",
        subcategoryId: "",
        pricePerDay: "",
        deposit: "",
        stock: "",
        description: "",
        image: null,
      });
      setModalLoading(false);
      toast.success(apiRes?.message || "Product added successfully!");
    } catch (err) {
      setModalLoading(false);
      toast.error("Failed to add product");
    }
  };

  // ============ OPEN EDIT MODAL =================
  const openEditModal = (product: Product) => {
    setEditProduct({
      ...product,
      categoryId: product.categoryId || "",
      subcategoryId: product.subcategoryId || "",
      image: null,
    });
    setShowEditModal(true);
  };

  // ============ UPDATE PRODUCT =================
  const handleUpdateProduct = async () => {
    if (!editProduct) return;

    if (!editProduct.name?.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!editProduct.categoryId) {
      toast.error("Please select a category");
      return;
    }

    setModalLoading(true);

    try {
      const formData = new FormData();
      const chosenCategory = categories.find(
        (c) => c._id === editProduct.categoryId
      );
      const chosenSub = categories.find(
        (c) => c._id === editProduct.subcategoryId
      );

      formData.append("name", editProduct.name);
      formData.append("pricePerDay", String(editProduct.pricePerDay || 0));
      formData.append("deposit", String(editProduct.deposit || 0));
      formData.append("stock", String(editProduct.stock || 0));
      formData.append("description", editProduct.description || "");
      formData.append(
        "category",
        chosenCategory
          ? chosenCategory.name
          : editProduct.categoryName || editProduct.category || ""
      );
      formData.append(
        "subcategory",
        chosenSub
          ? chosenSub.name
          : editProduct.subcategoryName || editProduct.subcategory || ""
      );
      if (editProduct.categoryId)
        formData.append("categoryId", editProduct.categoryId);
      if (editProduct.subcategoryId)
        formData.append("subcategoryId", editProduct.subcategoryId);
      if (editProduct.image instanceof File)
        formData.append("image", editProduct.image);

      const apiPromise = callApi({
        method: "PUT",
        url: `${process.env.NEXT_PUBLIC_API_URL}/product/edit/${editProduct._id}`,
        data: formData,
        withToast: false,
      });

      const [apiRes] = await Promise.all([apiPromise, wait(3000)]);

      if (!apiRes) {
        setModalLoading(false);
        toast.error("Update failed");
        return;
      }

      // refresh and show success
      await loadProducts();
      setShowEditModal(false);
      setEditProduct(null);
      setModalLoading(false);
      toast.success(apiRes?.message || "Product updated successfully!");
    } catch (err) {
      setModalLoading(false);
      toast.error("Update failed");
    }
  };

  // ================ DELETE PRODUCT =================
  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    setModalLoading(true);

    try {
      const apiPromise = callApi({
        method: "DELETE",
        url: `${process.env.NEXT_PUBLIC_API_URL}/product/delete/${selectedProduct._id}`,
        withToast: false,
      });

      const [apiRes] = await Promise.all([apiPromise, wait(3000)]);

      if (!apiRes) {
        setModalLoading(false);
        toast.error("Delete failed");
        return;
      }

      // update local list immediately (hand-to-hand update)
      setProducts((prev) => prev.filter((p) => p._id !== selectedProduct._id));
      setModalLoading(false);
      setShowDeleteConfirm(false);
      setSelectedProduct(null);
      toast.success(apiRes?.message || "Product deleted successfully ✔");
    } catch (err) {
      setModalLoading(false);
      toast.error("Delete failed");
    }
  };

  // Filtering & pagination
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / productsPerPage)
  );
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage
  );

  return (
    <div className="p-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white">Products Management</h2>

        <div className="flex items-center gap-3">
          <div className="relative">
            <AiOutlineSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white text-lg" />
            <input
              type="text"
              placeholder="Search Product"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 pr-4 py-2 rounded-md bg-gray-800 text-white placeholder-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#530e55] text-white rounded-md font-medium hover:opacity-90"
          >
            + Add Product
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl p-6 shadow-md overflow-x-auto">
        {isLoadingProducts ? (
          <div className="flex justify-center py-10">
            <AiOutlineLoading3Quarters className="animate-spin text-gray-600 text-3xl" />
          </div>
        ) : (
          <table className="min-w-full text-sm text-left text-gray-700">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-4 py-2">Image</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2">Subcategory</th>
                <th className="px-4 py-2">Price/Day</th>
                <th className="px-4 py-2">Deposit</th>
                <th className="px-4 py-2">Stock</th>
                <th className="px-4 py-2">Description</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {currentProducts.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-3">
                    <Image
                      src={
                        product.image
                          ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/uploads/products/${product.image}`
                          : "/assets/images/default-product.png"
                      }
                      alt={product.name}
                      width={45}
                      height={45}
                      className="rounded-md object-cover cursor-pointer"
                      unoptimized
                    />
                  </td>

                  <td className="px-4 py-3">{product.name}</td>
                  <td className="px-4 py-3">
                    {product.categoryName || product.category}
                  </td>
                  <td className="px-4 py-3">
                    {product.subcategoryName || product.subcategory || ""}
                  </td>
                  <td className="px-4 py-3">{product.pricePerDay}</td>
                  <td className="px-4 py-3">{product.deposit}</td>
                  <td className="px-4 py-3">{product.stock}</td>
                  <td className="px-4 py-3">{product.description}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 text-xs font-bold rounded-full ${
                        product.isAvailable
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {product.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </td>

                  <td className="px-4 py-3 text-right space-x-2">
                    {/* EDIT BUTTON */}
                    <button
                      className="px-2 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-700"
                      onClick={() => openEditModal(product)}
                    >
                      Edit
                    </button>

                    {/* DELETE BUTTON */}
                    <button
                      className="px-2 py-1 text-xs font-bold rounded-full bg-red-100 text-red-700"
                      onClick={() => {
                        setSelectedProduct(product);
                        setShowDeleteConfirm(true);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* DELETE MODAL */}
        {showDeleteConfirm && selectedProduct && (
          <ConfirmModal
            isOpen={showDeleteConfirm}
            onClose={() => !modalLoading && setShowDeleteConfirm(false)}
            onConfirm={() => {
              if (!modalLoading) handleDeleteProduct();
            }}
            title="Delete Product"
            description={`Are you sure you want to delete "${selectedProduct.name}"? This action cannot be undone.`}
            confirmText={
              modalLoading ? (
                <AiOutlineLoading3Quarters size={14} className="animate-spin" />
              ) : (
                "Yes, Delete"
              )
            }
            cancelText="Cancel"
            type="danger"
          />
        )}

        {/* ADD PRODUCT MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-lg space-y-4 relative">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2">
                Add Product
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="p-2 border rounded"
                />

                {/* Category Dropdown */}
                <select
                  value={newProduct.categoryId}
                  onChange={(e) => {
                    const catId = e.target.value;
                    setNewProduct({
                      ...newProduct,
                      categoryId: catId,
                      subcategoryId: "",
                    });
                  }}
                  className="p-2 border rounded"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {/* Subcategory dropdown: only show when selected category has subcats */}
                {newProduct.categoryId &&
                getSubcategoriesFor(newProduct.categoryId).length > 0 ? (
                  <select
                    value={newProduct.subcategoryId}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        subcategoryId: e.target.value,
                      })
                    }
                    className="p-2 border rounded"
                  >
                    <option value="">Select Subcategory</option>
                    {getSubcategoriesFor(newProduct.categoryId).map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="No subcategories"
                    disabled
                    className="p-2 border rounded bg-gray-100"
                  />
                )}

                <input
                  type="number"
                  placeholder="Price Per Day"
                  value={newProduct.pricePerDay}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      pricePerDay: e.target.value,
                    })
                  }
                  className="p-2 border rounded"
                />

                <input
                  type="number"
                  placeholder="Deposit"
                  value={newProduct.deposit}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, deposit: e.target.value })
                  }
                  className="p-2 border rounded"
                />

                <input
                  type="number"
                  placeholder="Stock"
                  value={newProduct.stock}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, stock: e.target.value })
                  }
                  className="p-2 border rounded"
                />
              </div>

              <textarea
                placeholder="Description"
                rows={3}
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
                className="w-full p-2 border rounded"
              />

              {/* Preview Image Before Upload */}
              <div className="flex justify-center mb-3">
                <Image
                  src={
                    newProduct.image
                      ? URL.createObjectURL(newProduct.image)
                      : "/assets/images/default-product.png"
                  }
                  alt="Preview"
                  width={100}
                  height={100}
                  className="rounded-md border object-cover"
                  unoptimized
                />
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewProduct({
                    ...newProduct,
                    image: e.target.files?.[0] || null,
                  })
                }
                className="w-full p-2 border rounded"
              />

              <div className="flex justify-end gap-3 pt-3">
                <button
                  disabled={modalLoading}
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-200"
                >
                  Cancel
                </button>

                <button
                  disabled={modalLoading}
                  onClick={handleAddProduct}
                  className="px-4 py-2 bg-[#530e55] text-white rounded hover:opacity-90 flex items-center gap-2"
                >
                  {modalLoading ? (
                    <>
                      <AiOutlineLoading3Quarters
                        size={16}
                        className="animate-spin"
                      />
                      <span>Adding...</span>
                    </>
                  ) : (
                    "Add Product"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EDIT PRODUCT MODAL */}
        {showEditModal && editProduct && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-lg space-y-4 relative">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2">
                Edit Product
              </h3>
              {/* Existing Image Preview */}
              {editProduct?.image && typeof editProduct.image === "string" && (
                <div className="flex justify-center mb-3">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/uploads/products/${editProduct.image}`}
                    alt="Current Image"
                    width={100}
                    height={100}
                    className="rounded-md border object-cover"
                    unoptimized
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editProduct.name}
                  onChange={(e) =>
                    setEditProduct({ ...editProduct, name: e.target.value })
                  }
                  className="p-2 border rounded"
                />

                <select
                  value={editProduct.categoryId || ""}
                  onChange={(e) => {
                    const catId = e.target.value;
                    setEditProduct({
                      ...editProduct,
                      categoryId: catId,
                      subcategoryId: "",
                    });
                  }}
                  className="p-2 border rounded"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                {editProduct.categoryId &&
                getSubcategoriesFor(editProduct.categoryId).length > 0 ? (
                  <select
                    value={editProduct.subcategoryId || ""}
                    onChange={(e) =>
                      setEditProduct({
                        ...editProduct,
                        subcategoryId: e.target.value,
                      })
                    }
                    className="p-2 border rounded"
                  >
                    <option value="">Select Subcategory</option>
                    {getSubcategoriesFor(editProduct.categoryId).map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="No subcategories"
                    disabled
                    className="p-2 border rounded bg-gray-100"
                  />
                )}

                <input
                  type="number"
                  value={editProduct.pricePerDay}
                  onChange={(e) =>
                    setEditProduct({
                      ...editProduct,
                      pricePerDay: e.target.value,
                    })
                  }
                  className="p-2 border rounded"
                />

                <input
                  type="number"
                  value={editProduct.deposit}
                  onChange={(e) =>
                    setEditProduct({ ...editProduct, deposit: e.target.value })
                  }
                  className="p-2 border rounded"
                />

                <input
                  type="number"
                  value={editProduct.stock}
                  onChange={(e) =>
                    setEditProduct({ ...editProduct, stock: e.target.value })
                  }
                  className="p-2 border rounded"
                />
              </div>

              <textarea
                rows={3}
                value={editProduct.description}
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    description: e.target.value,
                  })
                }
                className="w-full p-2 border rounded"
              />

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setEditProduct({
                    ...editProduct,
                    image: e.target.files?.[0] || editProduct.image,
                  })
                }
                className="w-full p-2 border rounded"
              />

              <div className="flex justify-end gap-3 pt-3">
                <button
                  disabled={modalLoading}
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border rounded hover:bg-gray-200"
                >
                  Cancel
                </button>

                <button
                  disabled={modalLoading}
                  onClick={handleUpdateProduct}
                  className="px-4 py-2 bg-[#530e55] text-white rounded hover:opacity-90 flex items-center gap-2"
                >
                  {modalLoading ? (
                    <>
                      <AiOutlineLoading3Quarters
                        size={16}
                        className="animate-spin"
                      />
                      <span>Updating...</span>
                    </>
                  ) : (
                    "Update Product"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex justify-center mt-6 items-center space-x-1">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3 py-1 rounded-md bg-gray-200"
            disabled={currentPage === 1}
          >
            &lt;
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setCurrentPage(num)}
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentPage === num
                  ? "bg-[#530e55] text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {num}
            </button>
          ))}

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="px-3 py-1 rounded-md bg-gray-200"
            disabled={currentPage === totalPages}
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
