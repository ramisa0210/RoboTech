import express from "express";
import { addProduct, getProducts, getProductBySlug } from "../controllers/productController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin can add products
router.post("/", protect, admin, addProduct);

// Get all products
router.get("/", getProducts);

// Get product by slug
router.get("/:slug", getProductBySlug);

export default router;
