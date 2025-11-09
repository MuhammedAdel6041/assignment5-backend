import express from "express";
import {
  addProduct,
  totalRevenueByCategory,
  totalItemsSold,
} from "../controllers/product.controller.js";

const router = express.Router();

// Product APIs
router.post("/", addProduct);
router.get("/revenue-by-category", totalRevenueByCategory);
router.get("/items-sold", totalItemsSold);

export default router;
