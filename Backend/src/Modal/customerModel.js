import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        contactNumber: { type: String, required: true },
        address: { type: String, required: true },
        status: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.model("Customer", customerSchema);
