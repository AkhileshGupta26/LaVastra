import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { createOrder, getDesignerOrders, getUserOrders, updateOrderStatus } from "../controllers/order.controller.js";

const router = express.Router();
router.post("/", verifyToken, createOrder);
router.get("/designer", verifyToken, getDesignerOrders);
router.get("/my-orders", verifyToken, getUserOrders);
router.patch("/:id/status", verifyToken, updateOrderStatus);

export default router;
