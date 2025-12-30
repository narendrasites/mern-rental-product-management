import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        contactNumber: { type: String },
        profileImage: { type: String },
        role: { type: String, default: "admin" },
        otp: { type: String, default: null },
        otpExpiry: { type: Date, default: null },
    },
    { timestamps: true }
);


export default mongoose.model("Admin", adminSchema);
