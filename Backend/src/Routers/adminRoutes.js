import express from "express";
import { protect } from "../Middleware/authMiddleware.js";
import { changePassword, forgotPassword, getProfile, loginAdmin, logoutAdmin, registerAdmin, resetPassword, updateProfile } from "../Controllers/adminController.js";


const adminRoutes = express.Router();

adminRoutes.post("/register", registerAdmin);
adminRoutes.post("/login", loginAdmin);
adminRoutes.put("/change-password", protect, changePassword);
adminRoutes.post("/logout", protect, logoutAdmin); 
adminRoutes.post("/forgot-password", forgotPassword);
adminRoutes.post("/reset-password", resetPassword);
adminRoutes.get("/profile", protect, getProfile); 
adminRoutes.put("/update-profile", protect, updateProfile);

export default adminRoutes;
