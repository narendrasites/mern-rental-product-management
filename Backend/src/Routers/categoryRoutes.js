import express from "express";
import { protect } from "../Middleware/authMiddleware.js";
import {
    addCategory,
    editCategory,
    deleteCategory,
    getAllCategories,
    getCategoryProfile,
    getChildrenByParent,
    getCategoryTree,
    getSubcategories,
} from "../Controllers/categoryController.js";

const categoryRoutes = express.Router();

// Admin Routes
categoryRoutes.post("/add", protect, addCategory);
categoryRoutes.put("/edit/:id", protect, editCategory);
categoryRoutes.delete("/delete/:id", protect, deleteCategory);
   
// View Routes
categoryRoutes.get("/list", protect, getAllCategories);
categoryRoutes.get("/profile/:id", protect, getCategoryProfile);
categoryRoutes.get("/subcategories/:id", protect, getSubcategories);

// New helper routes for frontend
categoryRoutes.get("/children/:parentId", protect, getChildrenByParent);
categoryRoutes.get("/tree", protect, getCategoryTree);
export default categoryRoutes;
