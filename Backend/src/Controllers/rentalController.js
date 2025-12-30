import { StatusCodes } from "http-status-codes";
import Rental from "../Modal/rentalModel.js";


//  Create Rent Order
export const createRental = async (req, res) => {
    try {
        const { customer, product, rentStart, rentDays, perDayPrice, securityDeposit } = req.body;

        if (!customer || !product || !rentStart || !rentDays || !perDayPrice || !securityDeposit) {
            return res.status(400).json({ message: "All required fields must be provided" });
        }

        // Auto calculate values
        const totalAmount = rentDays * perDayPrice;
        const expectedReturnDate = new Date(rentStart);
        expectedReturnDate.setDate(expectedReturnDate.getDate() + Number(rentDays));

        const rental = await Rental.create({
            customer,
            product,
            rentStart,
            rentDays,
            expectedReturnDate,
            perDayPrice,
            totalAmount,
            securityDeposit,
            status: "Rented",
            lateFees: 0,
            refundStatus: "Pending",
        });

        res.status(201).json({
            message: "Rental created successfully",
            rental,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//  View All Rentals
export const getAllRentals = async (req, res) => {
    try {
        const data = await Rental.find()
            .populate("customer", "fullName email")
            .populate("product", "name");

        res.status(StatusCodes.OK).json({ count: data.length, data });
    } catch (error) {
        res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: error.message });
    }
};

//  Update Rental Status & Auto Late Fee
export const updateRentalStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const rental = await Rental.findById(id);
        if (!rental)
            return res
                .status(StatusCodes.NOT_FOUND)
                .json({ message: "Rental not found" });

        // Late fee logic
        if (status === "Returned") {
            const diffTime =
                (new Date() - new Date(rental.rentStart)) / (1000 * 60 * 60 * 24);

            const extraDays = Math.max(0, Math.floor(diffTime - rental.rentDays));

            rental.lateFee = extraDays * rental.perDayPrice;
        }

        rental.status = status;
        await rental.save();

        res
            .status(StatusCodes.OK)
            .json({ message: "Status updated", rental });
    } catch (error) {
        res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: error.message });
    }
};

//  Calculate Late Fees
export const calculateLateFees = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await Rental.findById(id)
            .populate("customer")
            .populate("product");

        if (!rental) {
            return res.status(StatusCodes.NOT_FOUND).json({
                message: "Rental not found"
            });
        }

        const today = new Date();
        const expectedReturn = new Date(rental.expectedReturnDate);

        let daysLate = Math.floor((today - expectedReturn) / (1000 * 60 * 60 * 24));

        if (daysLate < 0) daysLate = 0;

        const lateFees = daysLate * rental.perDayPrice;

        return res.status(StatusCodes.OK).json({
            message: "Late fees calculated successfully",
            rentalId: id,
            daysLate,
            perDayPrice: rental.perDayPrice,
            lateFees,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Error calculating late fees",
            error: error.message,
        });
    }
};



//  Refund Deposit
export const refundDeposit = async (req, res) => {
    try {
        const rental = await Rental.findById(req.params.id);
        if (!rental)
            return res
                .status(StatusCodes.NOT_FOUND)
                .json({ message: "Rental not found" });

        rental.refundStatus = "Refunded";
        await rental.save();

        res
            .status(StatusCodes.OK)
            .json({ message: "Refund Successful", rental });
    } catch (error) {
        res
            .status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json({ message: error.message });
    }
};


//  Generate Invoice API
export const generateInvoice = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await Rental.findById(id)
            .populate("customer", "fullName email phone")
            .populate("product", "name description");

        if (!rental) {
            return res.status(StatusCodes.NOT_FOUND).json({
                message: "Rental not found",
            });
        }

        // Auto late fee calculation
        const today = new Date();
        const expectedReturn = new Date(rental.expectedReturnDate);

        let daysLate = Math.floor((today - expectedReturn) / (1000 * 60 * 60 * 24));
        if (daysLate < 0) daysLate = 0;

        const lateFees = daysLate * rental.perDayPrice;

        // Calculate Final Amount
        const finalAmount = rental.totalAmount + lateFees - rental.securityDeposit;

        const invoice = {
            rentalId: rental._id,
            customer: rental.customer,
            product: rental.product,
            rentStart: rental.rentStart,
            rentDays: rental.rentDays,
            expectedReturnDate: rental.expectedReturnDate,
            perDayPrice: rental.perDayPrice,
            totalRent: rental.totalAmount,
            lateFees: lateFees,
            securityDeposit: rental.securityDeposit,
            finalAmount: finalAmount,
            status: rental.status,
            refundStatus: rental.refundStatus
        };

        return res.status(StatusCodes.OK).json({
            message: "Invoice generated successfully",
            invoice,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Error generating invoice",
            error: error.message,
        });
    }
};



//  Mark Product as Lost
export const markLostProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const rental = await Rental.findById(id).populate("product");

        if (!rental) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Rental not found",
            });
        }

        // Check if already marked as lost
        if (rental.lostStatus === true) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Product already marked as lost",
            });
        }

        // Lost charge logic
        const lostCharge = (rental.perDayPrice * rental.rentDays) + rental.securityDeposit;

        rental.lostStatus = true;
        rental.lostCharge = lostCharge;
        rental.status = "Overdue";

        await rental.save();

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Product marked as lost successfully",
            data: {
                rentalId: rental._id,
                product: rental.product?.name,
                lostStatus: rental.lostStatus,
                lostCharge: rental.lostCharge,
            }
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};


