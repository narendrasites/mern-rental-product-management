import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/db/connection.js";
import adminRoutes from "./src/Routers/adminRoutes.js";
import productRoutes from "./src/Routers/productRoutes.js";
import categoryRoutes from "./src/Routers/categoryRoutes.js";
import customerRoutes from "./src/Routers/customerRoutes.js";
import rentalRoutes from "./src/Routers/rentalRoutes.js";

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
}));
app.use("/uploads", express.static("uploads"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/product", productRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/rentals", rentalRoutes);


app.listen(process.env.PORT, () => {
    console.log(` Server running on PORT ${process.env.PORT}`);
});
