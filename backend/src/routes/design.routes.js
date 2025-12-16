import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import {
    createDesign,
    getAllDesigns,
    likeDesign,
    commentOnDesign,
    getDesignComments,
    toggleReaction,
    getDesignsByDesigner,
    updateDesign,
    deleteDesign
} from "../controllers/design.controller.js";

const router = express.Router();

router.post("/", verifyToken, createDesign);
router.get("/", getAllDesigns);
router.get("/designer/:id", getDesignsByDesigner);
router.post("/:id/like", verifyToken, likeDesign);
router.post("/:id/comment", verifyToken, commentOnDesign);
router.get("/:id/comments", getDesignComments);
router.post("/comments/:id/react", verifyToken, toggleReaction);
router.put("/:id", verifyToken, updateDesign);
router.delete("/:id", verifyToken, deleteDesign);

export default router;
