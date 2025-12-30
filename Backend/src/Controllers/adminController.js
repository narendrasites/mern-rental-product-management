import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import sendEmail from "../utils/sendEmail.js";
import Admin from "../Modal/adminModel.js";
import asyncHandler from "express-async-handler";
import { StatusCodes } from "http-status-codes";


// Admin Register (One-Time Use)
export const registerAdmin = async (req, res) => {
    try {
        const { fullName, email, password, contactNumber } = req.body;

        console.log(req.body, "aaaaaaaaaa");
        const adminExists = await Admin.findOne({ email });
        if (adminExists) {
            return res.status(400).json({ message: "Email already exists" });
        }

        // const salt = await bcrypt.genSalt(10);
        // const hashedPassword = await bcrypt.hash(password, salt);
        const hashedPassword = await bcrypt.hash(password, 10);


        const newAdmin = await Admin.create({
            fullName,
            email,
            password: hashedPassword,
            contactNumber,
            role: "admin"
        });

        res.status(201).json({
            message: "Admin registered successfully",
            admin: {
                id: newAdmin._id,
                fullName: newAdmin.fullName,
                email: newAdmin.email,
                role: newAdmin.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// Admin Login
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log(req.body, "aaaaaa");
        if (!email || !password) {
            return res.status(400).json({ message: "Email and Password required" });
        }

        const admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(400).json({ message: "Invalid credentials (email not found)" });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials (wrong password)" });
        }

        const token = jwt.sign(
            { id: admin._id, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            message: "Login successful",
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            },
            token
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
};


// Admin Logout
export const logoutAdmin = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: "Admin Logout successfully",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET PROFILE
export const getProfile = asyncHandler(async (req, res) => {
    const admin = await Admin.findById(req.user._id).select(
        "fullName email profileImage contactNumber role"
    );

    if (!admin) {
        res.status(404);
        throw new Error("Admin not found");
    }

    res.status(200).json({
        message: "Admin profile fetched successfully",
        data: admin,
    });
});

//  UPDATE PROFILE
export const updateProfile = asyncHandler(async (req, res) => {
    const adminId = req.user._id;
    const admin = await Admin.findById(adminId);
    if (!admin) return res.status(404).json({ message: "Admin not found" });

    const { fullName, email, contactNumber } = req.body;

    console.log("Received Body:", req.body);
    console.log("Old Contact:", contactNumber);

    if (fullName) admin.fullName = fullName;
    if (email) admin.email = email;
    if (contactNumber) admin.contactNumber = contactNumber;

    await admin.save();

    console.log("Updated Contact:", admin.contactNumber);

    res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        admin,
    });
});




//  CHANGE PASSWORD
export const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;

        const adminId = req.user.id;
        const admin = await Admin.findById(adminId);

        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        // 
        const isMatch = await bcrypt.compare(oldPassword, admin.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Old password is incorrect" });
        }

        // 
        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "Passwords do not match" });
        }

        //
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // 
        admin.password = hashedPassword;
        await admin.save();
        console.log(admin.password, "changepassword");
        return res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        console.error("Change Password Error:", error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

//  FORGOT PASSWORD (Send OTP)
export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const admin = await Admin.findOne({ email });

        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        admin.otp = otp;
        admin.otpExpiry = Date.now() + 10 * 60 * 1000;
        await admin.save();

        const message = `Your OTP for password reset is: ${otp}`;
        await sendEmail({
            email: admin.email,
            subject: "Password Reset OTP",
            message,
        });

        res.status(200).json({ message: "OTP sent successfully to your email" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to send OTP" });
    }
};

//  RESET PASSWORD (Corrected)
export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const admin = await Admin.findOne({ email });

        if (!admin || admin.otp !== otp || admin.otpExpiry < Date.now()) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        //
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        admin.password = hashedPassword;
        admin.otp = null;
        admin.otpExpiry = null;
        await admin.save();

        res.json({ message: "Password reset successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};



