import { StatusCodes } from "http-status-codes";
import Customer from "../Modal/customerModel.js";

//  Add Customer
export const addCustomer = async (req, res) => {
    try {
        const { fullName, email, contactNumber, address } = req.body;

        if (!fullName || !email || !contactNumber || !address) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "All fields are required",
            });
        }

        const exist = await Customer.findOne({ email });
        if (exist) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Email already exists",
            });
        }

        const customer = await Customer.create({
            fullName,
            email,
            contactNumber,
            address,
        });

        return res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Customer created successfully",
            customer,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

//  Get Customer List
export const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });

        return res.status(StatusCodes.OK).json({
            success: true,
            count: customers.length,
            customers,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Customer
export const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Customer not found",
            });
        }

        const updated = await Customer.findByIdAndUpdate(id, req.body, { new: true });

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Customer updated successfully",
            customer: updated,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

//  Delete Customer
export const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;

        const customer = await Customer.findById(id);
        if (!customer) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Customer not found",
            });
        }

        await customer.deleteOne();

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Customer deleted successfully",
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

//  Customer Profile with Rental History (future extendable)
export const getCustomerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const customer = await Customer.findById(id).lean();

        if (!customer) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Customer not found",
            });
        }

        //integrate rentals later
        customer.rentalHistory = [];
        customer.totalRentPaid = 0;
        customer.pendingRefund = 0;

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Customer profile fetched successfully",
            customer,
        });

    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};
