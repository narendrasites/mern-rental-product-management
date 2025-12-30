import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },

        // human readable fallback (kept for backwards compatibility)
        category: { type: String, required: true },
        subcategory: { type: String, default: null },

        // recommended canonical refs
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null,
        },
        subcategoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null,
        },

        pricePerDay: { type: Number, required: true },
        deposit: { type: Number, required: true },
        stock: { type: Number, required: true },
        description: { type: String },
        image: { type: String },
        isAvailable: { type: Boolean, default: true },
        rentedBy: { type: String, default: null },
    },
    { timestamps: true }
);

export default mongoose.model("Product", productSchema);
