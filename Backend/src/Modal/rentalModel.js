import mongoose from "mongoose";

const rentalSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true,
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },
    rentStart: {
        type: Date,
        required: true,
    },
    rentDays: {
        type: Number,
        required: true,
    },

    //  Auto-calculated: rentStart + rentDays
    expectedReturnDate: {
        type: Date,
        required: true,
    },

    perDayPrice: {
        type: Number,
        required: true,
    },

    securityDeposit: {
        type: Number,
        default: 0,
    },

    totalAmount: {
        type: Number,
        default: 0,
    },

    status: {
        type: String,
        enum: ["Pending", "Rented", "Returned", "Overdue"],
        default: "Pending",
    },

    refundStatus: {
        type: String,
        enum: ["Pending", "Refunded"],
        default: "Pending",
    },

    //  Late Fees will be saved after calculation
    lateFees: {
        type: Number,
        default: 0,
    },

    //  LOST PRODUCT FIELDS (HERE IS PERFECT PLACE)
    lostStatus: {
        type: Boolean,
        default: false,
    },

    lostCharge: {
        type: Number,
        default: 0,
    },

}, { timestamps: true });

export default mongoose.model("Rental", rentalSchema);
