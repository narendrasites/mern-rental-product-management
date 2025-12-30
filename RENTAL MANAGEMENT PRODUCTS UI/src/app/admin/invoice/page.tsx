"use client";

import React, { useEffect, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { toast } from "sonner";
import { FiSearch } from "react-icons/fi";

type Rental = {
  _id: string;
  customer?: { fullName?: string; email?: string };
  product?: { name?: string; description?: string };
  status?: string;
  totalRent?: number;
  totalAmount?: number;
  lateFees?: number;
  refundAmount?: number;
  lostCharge?: number;
};

export default function RentalInvoicePage() {
  const { execute } = useRequest();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const fetchRentals = async () => {
    execute({
      method: "GET",
      url: `${process.env.NEXT_PUBLIC_API_URL}/rentals/all`,
      onSuccess: (res: any) => {
        setRentals(res?.rentals || []);
      },
      onError: () => toast.error("Failed to load data"),
    });
  };

  useEffect(() => {
    fetchRentals();
  }, []);

  const markReturned = async (id: string) => {
    if (loadingId) return;
    setLoadingId(id);

    execute({
      method: "PUT",
      url: `${process.env.NEXT_PUBLIC_API_URL}/rentals/update/${id}`,
      data: { status: "Returned" },
      onSuccess: () => {
        toast.success("Item marked Returned");
        fetchRentals();
        setLoadingId(null);
      },
      onError: () => {
        toast.error("Return failed");
        setLoadingId(null);
      },
    });
  };

  const refundAmount = async (id: string) => {
    if (loadingId) return;
    setLoadingId(id);

    execute({
      method: "PUT",
      url: `${process.env.NEXT_PUBLIC_API_URL}/rentals/refund/${id}`,
      onSuccess: () => {
        toast.success("Refund processed");
        fetchRentals();
        setLoadingId(null);
      },
      onError: () => {
        toast.error("Refund failed");
        setLoadingId(null);
      },
    });
  };

  const markLost = async (id: string) => {
    if (loadingId) return;
    setLoadingId(id);

    execute({
      method: "PUT",
      url: `${process.env.NEXT_PUBLIC_API_URL}/rentals/lost/${id}`,
      onSuccess: () => {
        toast.success("Product marked Lost");
        fetchRentals();
        setLoadingId(null);
      },
      onError: () => {
        toast.error("Lost update failed");
        setLoadingId(null);
      },
    });
  };

  const fmt = (n?: number) =>
    typeof n === "number" ? `₹${n.toLocaleString("en-IN")}` : "-";

  const filtered = rentals.filter((r) =>
    `${r.customer?.fullName ?? ""} ${r.product?.name ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="p-3 pt-2 max-w-6xl">
      <h1 className="text-2xl font-bold text-white">
        Rental Invoice Management
      </h1>

      {/* Search */}
      <div className="flex justify-end my-3">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            placeholder="Search customer..."
            className="pl-10 pr-4 py-2 border rounded-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full text-sm text-center">
          <thead className="bg-[#530e55] text-white">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Late Fee</th>
              <th className="px-4 py-3">Refund</th>
              <th className="px-4 py-3">Lost Charge</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((r) => (
              <tr key={r._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-2">
                  <div className="font-semibold">{r.customer?.fullName}</div>
                  <div className="text-xs text-gray-500">
                    {r.customer?.email}
                  </div>
                </td>

                <td>{fmt(r.totalAmount ?? r.totalRent)}</td>

                <td>
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold ${
                      r.status === "Returned"
                        ? "bg-green-200 text-green-800"
                        : r.status === "Lost"
                        ? "bg-red-200 text-red-800"
                        : "bg-yellow-200 text-yellow-800"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>

                <td>{fmt(r.lateFees)}</td>
                <td>{fmt(r.refundAmount)}</td>
                <td>{fmt(r.lostCharge)}</td>

                <td className="flex justify-center gap-2 py-2">
                  <button
                    disabled={r.status === "Returned" || loadingId === r._id}
                    onClick={() => markReturned(r._id)}
                    className="px-3 py-1 bg-green-600 text-white rounded text-xs disabled:bg-gray-400"
                  >
                    Return
                  </button>

                  <button
                    disabled={loadingId === r._id}
                    onClick={() => refundAmount(r._id)}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-xs"
                  >
                    Refund
                  </button>

                  <button
                    disabled={loadingId === r._id}
                    onClick={() => markLost(r._id)}
                    className="px-3 py-1 bg-red-600 text-white rounded text-xs"
                  >
                    Lost
                  </button>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-gray-500">
                  No Rentals Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
