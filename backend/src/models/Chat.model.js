import mongoose from "mongoose";

const chatSchema = new mongoose.Schema({
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    lastMessage: { type: String },
    blockedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }, // User who blocked the chat
    deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Users who deleted this chat
    updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("Chat", chatSchema);
