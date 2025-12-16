import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { addRating } from "../controllers/rating.controller.js";

const router = express.Router();
router.post("/", verifyToken, addRating);

export default router;
