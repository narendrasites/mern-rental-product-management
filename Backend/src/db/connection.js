import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "rental_products",
    });
    console.log("MongoDB Connected: rental_products DB");
  } catch (error) {
    console.log("MongoDB Error:", error.message);
  }
};

export default connectDB;
