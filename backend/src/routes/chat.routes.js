import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { createOrGetChat, getUserChats, getChatMessages, toggleBlockChat, deleteChat } from "../controllers/chat.controller.js";

const router = express.Router();

// Get all my conversations
router.get("/", verifyToken, getUserChats);

// Start or Open a conversation
router.post("/", verifyToken, createOrGetChat);

// Get messages for a specific chat
router.get("/:chatId/messages", verifyToken, getChatMessages);

// Toggle Block
router.patch("/:chatId/block", verifyToken, toggleBlockChat);

// Delete Chat
router.delete("/:chatId", verifyToken, deleteChat);

export default router;
