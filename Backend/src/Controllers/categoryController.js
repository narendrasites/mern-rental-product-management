import { StatusCodes } from "http-status-codes";
import Category from "../Modal/categoryModel.js";
import Product from "../Modal/productModel.js";

/**
 * Helper: build nested category tree (recursive)
 * Useful for frontend dropdown that expects nested structure.
 */
const buildTree = (items, parent = null) => {
    return items
        .filter(i => String(i.parentCategory) === String(parent))
        .map(i => ({
            _id: i._id,
            name: i.name,
            description: i.description,
            status: i.status,
            children: buildTree(items, i._id.toString())
        }));
};

export const addCategory = async (req, res) => {
    try {
        const { name, description, parentCategory } = req.body;

        if (!name) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Category name is required",
            });
        }

        const alreadyExists = await Category.findOne({ name });
        if (alreadyExists) {
            return res.status(StatusCodes.CONFLICT).json({
                success: false,
                message: "Category already exists",
            });
        }

        // Prevent parentCategory equals itself (not possible on create but safe)
        const newCategory = await Category.create({
            name,
            description,
            parentCategory: parentCategory || null,
        });

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Category added successfully",
            category: newCategory,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

export const editCategory = async (req, res) => {
    try {
        const { name, description, parentCategory } = req.body;
        const categoryId = req.params.id;

        if (parentCategory && parentCategory === categoryId) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Category cannot be its own parent",
            });
        }

        // Optional: prevent cycles (simple check: parent cannot be a descendant of category)
        if (parentCategory) {
            // check parent is not a descendant of current category
            const isDescendant = async (candidateParentId, targetId) => {
                if (!candidateParentId) return false;
                if (String(candidateParentId) === String(targetId)) return true;
                const parent = await Category.findById(candidateParentId);
                if (!parent) return false;
                return isDescendant(parent.parentCategory, targetId);
            };
            const cyc = await isDescendant(parentCategory, categoryId);
            if (cyc) {
                return res.status(StatusCodes.BAD_REQUEST).json({
                    success: false,
                    message: "Invalid parentCategory (would create cycle)",
                });
            }
        }

        const updated = await Category.findByIdAndUpdate(
            categoryId,
            {
                name,
                description,
                parentCategory: parentCategory || null,
            },
            { new: true }
        ).populate("parentCategory");

        if (!updated) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Category not found",
            });
        }

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Category updated successfully",
            category: updated,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const id = req.params.id;

        // Prevent deletion if subcategories exist
        const subCount = await Category.countDocuments({ parentCategory: id });
        if (subCount > 0) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Cannot delete category with subcategories. Remove or reassign them first.",
            });
        }

        // Prevent deletion if products exist with this category
        const productCount = await Product.countDocuments({ $or: [{ category: id }, { subcategory: id }] });
        if (productCount > 0) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Cannot delete category because products are linked to it. Reassign or delete those products first.",
            });
        }

        const deleted = await Category.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Category not found",
            });
        }

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Category deleted successfully",
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

export const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find()
            .populate("parentCategory", "name")
            .sort({ createdAt: -1 });

        res.status(StatusCodes.OK).json({
            success: true,
            total: categories.length,
            categories,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

export const getCategoryProfile = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)
            .populate("parentCategory", "name");

        if (!category) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Category not found",
            });
        }

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Category fetched successfully",
            category,
        });
    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Subcategories by Parent ID
export const getSubcategories = async (req, res) => {
    try {
        const parentId = req.params.id;

        if (!parentId || !mongoose.Types.ObjectId.isValid(parentId)) {
            return res.status(400).json({ success: false, message: "Invalid parent id" });
        }

        const subcats = await Category.find({ parentCategory: parentId }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: subcats.length,
            subcategories: subcats,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// New: return children of a parent (useful for dynamic dropdowns)
export const getChildrenByParent = async (req, res) => {
    try {
        const parentId = req.params.parentId === "null" ? null : req.params.parentId;
        const children = await Category.find({ parentCategory: parentId }).sort({ name: 1 });
        return res.status(StatusCodes.OK).json({ success: true, children });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};

// New: return nested category tree for frontend
export const getCategoryTree = async (req, res) => {
    try {
        const categories = await Category.find().lean();
        // convert parentCategory ids to string for consistent comparison
        const normalized = categories.map(c => ({ ...c, parentCategory: c.parentCategory ? String(c.parentCategory) : null }));
        const tree = buildTree(normalized, null);
        return res.status(StatusCodes.OK).json({ success: true, tree });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: error.message });
    }
};
