import express from "express";
import { addCustomer, deleteCustomer, getCustomerProfile, getCustomers, updateCustomer } from "../Controllers/customerController.js";
import { protect } from "../Middleware/authMiddleware.js";


const customerRoutes = express.Router();

customerRoutes.post("/add", protect, addCustomer);
customerRoutes.get("/list", protect, getCustomers);
customerRoutes.put("/edit/:id", protect, updateCustomer);
customerRoutes.delete("/delete/:id", protect, deleteCustomer);
customerRoutes.get("/profile/:id", protect, getCustomerProfile);

export default customerRoutes;
