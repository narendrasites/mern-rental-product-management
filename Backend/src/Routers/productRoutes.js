import express from "express";
import { protect } from "../Middleware/authMiddleware.js";
import upload from "../Middleware/uploadMiddleware.js";
import {
    addProduct,
    editProduct,
    deleteProduct,
    getAllProducts,
    getProductProfile,
} from "../Controllers/productController.js";

const productRoutes = express.Router();

//  Routes
productRoutes.post("/add", protect, upload.single("image"), addProduct);
productRoutes.put("/edit/:id", protect, upload.single("image"), editProduct);
productRoutes.delete("/delete/:id", protect, deleteProduct);
productRoutes.get("/list", protect, getAllProducts);
productRoutes.get("/profile/:id", protect, getProductProfile);

export default productRoutes;
