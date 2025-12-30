import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        description: { type: String, default: null },
        parentCategory: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null,
        },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model("Category", categorySchema);
