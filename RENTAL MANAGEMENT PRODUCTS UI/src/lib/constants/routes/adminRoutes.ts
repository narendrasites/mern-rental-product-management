import { FaTachometerAlt, FaUser, FaCogs, FaUserCircle } from "react-icons/fa";
import { MdArrowRightAlt } from "react-icons/md";
import { IconType } from "react-icons";

export type RouteItem = {
  name: string;
  path: string;
  icon?: IconType;
  children?: RouteItem[];
};

export const adminRoutes: RouteItem[] = [
  { name: "Dashboard", path: "/admin/dashboard", icon: FaTachometerAlt },
  {
    name: "Products",
    path: "/admin/products",
    icon: FaUser,
    children: [
      {
        name: "All Products",
        path: "/admin/products/all-products",
        icon: MdArrowRightAlt,
      },
    ],
  },
  { name: "Profile", path: "/admin/profile", icon: FaUserCircle },
  {
    name: "Settings",
    path: "/admin",
    icon: FaCogs,
    children: [
      {
        name: "Category",
        path: "/admin/settings/category",
        icon: MdArrowRightAlt,
      },
    ],
  },
  { name: "Customers", path: "/admin/customer", icon: FaUser },
  { name: "Invoice", path: "/admin/invoice/create", icon: FaUser },
  { name: "InvoiceList", path: "/admin/invoice", icon: FaUser },
];
