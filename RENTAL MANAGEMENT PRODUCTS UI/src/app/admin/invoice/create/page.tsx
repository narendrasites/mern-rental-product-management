"use client";

import React, { useEffect, useMemo, useState } from "react";
import useRequest from "@/hooks/useRequest";
import { toast } from "sonner";
import { FiSearch } from "react-icons/fi";
import { HiPlus, HiMinus } from "react-icons/hi";
import Image from "next/image";

type Customer = {
  _id: string;
  fullName: string;
  email?: string;
  contactNumber?: string;
  address?: string;
};

type Product = {
  _id: string;
  name: string;
  pricePerDay?: number;
  deposit?: number;
};

type OrderRow = {
  id: string;
  name: string;
  rentDays: number;
  perDayPrice: number;
  securityDeposit: number;
  quantity: number;
  exchangeDate: string;
};

export default function CreateInvoicePage() {
  const { execute } = useRequest();
  const [invoiceCreated, setInvoiceCreated] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [rentStart, setRentStart] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [exchangeDate, setExchangeDate] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState<string>("");

  const [productSearch, setProductSearch] = useState("");
  const [showProductDropdown, setShowProductDropdown] = useState(false);

  const [orderRows, setOrderRows] = useState<OrderRow[]>([]);
  const [invoiceData, setInvoiceData] = useState<any | null>(null);

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  const computeDays = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return Math.max(
      1,
      Math.ceil((e.getTime() - s.getTime()) / (1000 * 3600 * 24))
    );
  };

  const loadData = async () => {
    try {
      const cusRes = await execute({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/customer/list`,
      });
      setCustomers(cusRes?.customers ?? []);

      const proRes = await execute({
        method: "GET",
        url: `${process.env.NEXT_PUBLIC_API_URL}/product/list`,
      });
      setProducts(proRes?.products ?? []);
    } catch {
      toast.error("Failed loading data!");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    return products.filter((x) =>
      x.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [productSearch, products]);

  const selectProduct = (id: string) => {
    if (!exchangeDate) return toast.error("Return Date Required!");

    const p = products.find((x) => x._id === id);
    if (!p) return;

    setOrderRows((prev) => [
      ...prev,
      {
        id: p._id,
        name: p.name,
        rentDays: computeDays(rentStart, exchangeDate),
        perDayPrice: p.pricePerDay ?? 0,
        securityDeposit: p.deposit ?? 0,
        quantity: 1,
        exchangeDate,
      },
    ]);

    setProductSearch("");
    setShowProductDropdown(false);
    toast.success("Product Added!");
  };

  const updateQty = (id: string, date: string, val: number) => {
    setOrderRows((r) =>
      r.map((x) =>
        x.id === id && x.exchangeDate === date
          ? { ...x, quantity: Math.max(1, x.quantity + val) }
          : x
      )
    );
  };

  const subtotal = (x: OrderRow) =>
    x.rentDays * x.perDayPrice * x.quantity + x.securityDeposit * x.quantity;

  const totalRent = orderRows.reduce(
    (a, c) => a + c.rentDays * c.perDayPrice * c.quantity,
    0
  );
  const totalDeposit = orderRows.reduce(
    (a, c) => a + c.securityDeposit * c.quantity,
    0
  );

  const totalPayable = totalRent;

  const saveInvoice = () => {
    if (!selectedCustomer) return toast.error("Select customer");
    if (!orderRows.length) return toast.error("Add products!");

    const customer = customers.find((x) => x._id === selectedCustomer);

    setInvoiceData({
      customer,
      rentStart,
      returnDate: exchangeDate,
      items: orderRows,
      totalRent,
      totalDeposit,
      totalPayable,
    });

    setInvoiceCreated(true);
    toast.success("Invoice created!");
  };

  return (
    <div className="p-4">
      {!invoiceCreated && (
        <>
          <h2 className="text-xl font-bold text-white mb-3">Create Invoice</h2>

          <div className="bg-white p-4 rounded grid grid-cols-3 gap-4 mb-4">
            <div>
              <label>Rent Start</label>
              <input
                type="date"
                className="border p-2 rounded w-full"
                value={rentStart}
                onChange={(e) => setRentStart(e.target.value)}
              />
            </div>
            <div>
              <label>Return Date *</label>
              <input
                type="date"
                className="border p-2 rounded w-full"
                value={exchangeDate}
                onChange={(e) => setExchangeDate(e.target.value)}
              />
            </div>
            <div>
              <label>Customer</label>
              <select
                className="border p-2 rounded w-full"
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
              >
                <option value="">Select Customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 🔍 Search + Dropdown */}
          <div className="bg-white p-4 rounded mb-4 relative">
            <label>Search Product</label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input
                className="border p-2 pl-10 rounded w-full"
                placeholder="Search product"
                value={productSearch}
                onChange={(e) => {
                  setProductSearch(e.target.value);
                  setShowProductDropdown(true);
                }}
              />
            </div>

            {showProductDropdown && filteredProducts.length > 0 && (
              <div className="absolute bg-white w-full border rounded shadow-md max-h-40 overflow-y-auto mt-1 z-50">
                {filteredProducts.map((p) => (
                  <div
                    key={p._id}
                    className="px-3 py-2 cursor-pointer hover:bg-gray-200"
                    onClick={() => selectProduct(p._id)}
                  >
                    {p.name} — ₹{p.pricePerDay}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Items Table */}
          <h3 className="text-white font-semibold mb-2">Items Table</h3>
          <div className="bg-white p-4 rounded mb-4 overflow-x-auto">
            <table className="w-full text-center text-sm">
              <thead className="bg-[#530e55] text-white">
                <tr>
                  <th>Product</th>
                  <th>Days</th>
                  <th>Per Day</th>
                  <th>Deposit</th>
                  <th>Return Date</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {orderRows.map((x, i) => (
                  <tr key={i}>
                    <td>{x.name}</td>
                    <td>{x.rentDays}</td>
                    <td>{fmt(x.perDayPrice)}</td>
                    <td>{fmt(x.securityDeposit)}</td>
                    <td>{x.exchangeDate}</td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          className="px-2 border rounded"
                          onClick={() => updateQty(x.id, x.exchangeDate, -1)}
                        >
                          <HiMinus />
                        </button>
                        {x.quantity}
                        <button
                          className="px-2 border rounded"
                          onClick={() => updateQty(x.id, x.exchangeDate, 1)}
                        >
                          <HiPlus />
                        </button>
                      </div>
                    </td>
                    <td>{fmt(subtotal(x))}</td>
                  </tr>
                ))}

                {orderRows.length > 0 && (
                  <>
                    <tr>
                      <td
                        colSpan={6}
                        className="text-right font-semibold text-red-600"
                      >
                        Total Deposit -
                      </td>
                      <td className="font-bold text-red-600">
                        {fmt(totalDeposit)}
                      </td>
                    </tr>

                    <tr className="font-bold text-lg">
                      <td colSpan={6} className="text-right pr-4">
                        Final Payable
                      </td>
                      <td className="text-green-600">{fmt(totalPayable)}</td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          <button
            className="px-6 py-2 bg-[#530e55] text-white rounded"
            onClick={saveInvoice}
          >
            Create Invoice
          </button>
        </>
      )}

      {/* BILL SECTION */}
      {invoiceCreated && invoiceData && (
        <div
          id="print-area"
          className="bg-white p-4 rounded shadow max-w-xs mx-auto text-sm"
        >
          <style>
            {`
              @media print {
                body { margin: 0; padding: 0; }
                #print-area {
                  width: 80mm !important;
                  padding: 0 !important;
                  font-size: 10px !important;
                }
                button { display: none !important; }
              }
            `}
          </style>

          <div className="text-center mb-1">
            <Image
              src="/logo.png"
              alt="Company Logo"
              width={50}
              height={50}
              className="mx-auto"
            />
            <p className="font-bold">Rental Company Pvt Ltd</p>
            <p>Email: rentalcompany@gmail.com</p>
            <p>Indore, MP</p>
          </div>

          <hr />

          <p className="font-semibold mt-2">Bill To:</p>
          <p>{invoiceData.customer.fullName}</p>
          {invoiceData.customer.contactNumber && (
            <p>{invoiceData.customer.contactNumber}</p>
          )}
          {invoiceData.customer.address && (
            <p>{invoiceData.customer.address}</p>
          )}

          <hr className="my-2" />

          <table className="w-full text-xs text-center">
            <thead>
              <tr>
                <th>P</th>
                <th>D</th>
                <th>Q</th>
                <th>Amt</th>
              </tr>
            </thead>

            <tbody>
              {invoiceData.items.map((x: any, i: number) => (
                <tr key={i}>
                  <td>{x.name}</td>
                  <td>{x.rentDays}</td>
                  <td>{x.quantity}</td>
                  <td>{fmt(subtotal(x))}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td colSpan={3} className="text-right">
                  Total:
                </td>
                <td>{fmt(invoiceData.totalPayable)}</td>
              </tr>
            </tbody>
          </table>

          <hr className="my-2" />

          <p className="text-center font-semibold">Thank You! Visit Again</p>

          <div className="text-center mt-3">
            <button
              className="bg-[#530e55] text-white px-4 py-1 rounded"
              onClick={() => window.print()}
            >
              Print
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
