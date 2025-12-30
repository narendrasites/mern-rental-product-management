import Product from "../Modal/productModel.js";
import Category from "../Modal/categoryModel.js";
import { StatusCodes } from "http-status-codes";
import mongoose from "mongoose";

// Helper to resolve names (fallback to stored strings)
const resolveCategoryNames = (product) => {
    const mainCategoryName =
        (product.categoryId && product.categoryId.name) ||
        product.category ||
        null;
    const subCategoryName =
        (product.subcategoryId && product.subcategoryId.name) ||
        product.subcategory ||
        null;

    return { mainCategoryName, subCategoryName };
};

// Add Product
export const addProduct = async (req, res) => {
    try {
        const {
            name,
            pricePerDay,
            deposit,
            stock,
            description,
            category,
            subcategory,
            categoryId,
            subcategoryId,
        } = req.body;

        if (!name || !pricePerDay || deposit == null || stock == null) {
            return res
                .status(StatusCodes.BAD_REQUEST)
                .json({ success: false, message: "All required fields must be provided" });
        }

        // If categoryId is provided, try to fetch category name
        let mainCatName = category;
        let subCatName = subcategory;

        if (categoryId) {
            const cat = await Category.findById(categoryId);
            if (!cat) {
                return res
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ success: false, message: "Invalid categoryId provided" });
            }
            mainCatName = cat.name;
        }

        if (subcategoryId) {
            const scap = await Category.findById(subcategoryId);
            if (!scap) {
                return res
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ success: false, message: "Invalid subcategoryId provided" });
            }
            subCatName = scap.name;
        }

        const product = new Product({
            name,
            category: mainCatName || (category ? category : ""),
            subcategory: subCatName || null,
            categoryId: categoryId ? categoryId : null,
            subcategoryId: subcategoryId ? subcategoryId : null,
            pricePerDay,
            deposit,
            stock,
            description,
            image: req.file ? req.file.filename : null,
        });

        const savedProduct = await product.save();

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Product added successfully",
            product: savedProduct,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// Edit Product
export const editProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product)
            return res
                .status(StatusCodes.NOT_FOUND)
                .json({ success: false, message: "Product not found" });

        const {
            name,
            pricePerDay,
            deposit,
            stock,
            description,
            category,
            subcategory,
            categoryId,
            subcategoryId,
            isAvailable,
        } = req.body;

        // If categoryId provided, validate it
        let mainCatName = category ?? product.category;
        let subCatName = subcategory ?? product.subcategory;

        if (categoryId) {
            const cat = await Category.findById(categoryId);
            if (!cat) {
                return res
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ success: false, message: "Invalid categoryId provided" });
            }
            mainCatName = cat.name;
        }

        if (subcategoryId) {
            const scap = await Category.findById(subcategoryId);
            if (!scap) {
                return res
                    .status(StatusCodes.BAD_REQUEST)
                    .json({ success: false, message: "Invalid subcategoryId provided" });
            }
            subCatName = scap.name;
        }

        const updateData = {
            name: name ?? product.name,
            category: mainCatName ?? product.category,
            subcategory: subCatName ?? product.subcategory,
            categoryId: categoryId !== undefined ? categoryId : product.categoryId,
            subcategoryId:
                subcategoryId !== undefined ? subcategoryId : product.subcategoryId,
            pricePerDay: pricePerDay ?? product.pricePerDay,
            deposit: deposit ?? product.deposit,
            stock: stock ?? product.stock,
            description: description ?? product.description,
            isAvailable: isAvailable !== undefined ? isAvailable : product.isAvailable,
            image: req.file ? req.file.filename : product.image,
        };

        const updated = await Product.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
        });

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Product updated successfully",
            product: updated,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Product
export const deleteProduct = async (req, res) => {
    try {
        const deleted = await Product.findByIdAndDelete(req.params.id);
        if (!deleted)
            return res
                .status(StatusCodes.NOT_FOUND)
                .json({ success: false, message: "Product not found" });

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// View All Products (with category/subcategory populated)
export const getAllProducts = async (req, res) => {
    try {
        const { category, subcategory, available } = req.query;

        let filter = {};
        if (category) filter.categoryId = category;
        if (subcategory) filter.subcategoryId = subcategory;
        if (available) filter.isAvailable = available === "true";

        // Populate categoryId and subcategoryId to get names easily
        const products = await Product.find(filter)
            .populate("categoryId", "name")
            .populate("subcategoryId", "name")
            .sort({ createdAt: -1 });

        // Map response so frontend always gets `categoryName` and `subcategoryName`
        const mapped = products.map((p) => {
            const { mainCategoryName, subCategoryName } = resolveCategoryNames(p);
            return {
                ...p.toObject(),
                categoryName: mainCategoryName,
                subcategoryName: subCategoryName,
            };
        });

        res.status(StatusCodes.OK).json({
            success: true,
            count: mapped.length,
            products: mapped,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// Product Profile (Single Product)
export const getProductProfile = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate("categoryId", "name")
            .populate("subcategoryId", "name");

        if (!product)
            return res
                .status(StatusCodes.NOT_FOUND)
                .json({ success: false, message: "Product not found" });

        const { mainCategoryName, subCategoryName } = resolveCategoryNames(product);

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Product details fetched successfully",
            product: { ...product.toObject(), categoryName: mainCategoryName, subcategoryName: subCategoryName },
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};
