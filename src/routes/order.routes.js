import express from "express";
import {
  createOrder,
  averageOrderValue,
  customersWithoutOrders,
  topCustomerByItems,
  top10CustomersBySpending,
  customersWithFiveOrders,
  percentageMultipleOrders,
  earliestOrderCustomer,
} from "../controllers/order.controller.js";

const router = express.Router();

router.post("/", createOrder);
router.get("/average-value", averageOrderValue);
router.get("/no-orders", customersWithoutOrders);
router.get("/top-customer", topCustomerByItems);
router.get("/top-10-spenders", top10CustomersBySpending);
router.get("/frequent-customers", customersWithFiveOrders);
router.get("/multiple-order-percentage", percentageMultipleOrders);
router.get("/earliest-order", earliestOrderCustomer);

export default router;
