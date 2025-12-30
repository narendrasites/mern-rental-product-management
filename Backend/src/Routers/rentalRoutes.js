import express from "express";
import { calculateLateFees, createRental, generateInvoice, getAllRentals, markLostProduct, refundDeposit, updateRentalStatus } from "../Controllers/rentalController.js";


const rentalRoutes = express.Router();

rentalRoutes.post("/create", createRental);
rentalRoutes.get("/all", getAllRentals);
rentalRoutes.put("/update/:id", updateRentalStatus);
rentalRoutes.get("/latefees/:id", calculateLateFees);
rentalRoutes.put("/refund/:id", refundDeposit);
rentalRoutes.get("/invoice/:id", generateInvoice);
rentalRoutes.put("/lost/:id", markLostProduct);

export default rentalRoutes;
