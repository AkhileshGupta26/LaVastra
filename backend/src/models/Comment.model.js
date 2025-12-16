import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    designId: { type: mongoose.Schema.Types.ObjectId, ref: "Design" },

    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null }, // For nested comments
    text: String,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Keep for backward compatibility or simple likes
    reactions: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        type: { type: String, enum: ["LIKE", "LOVE", "LAUGH", "WOW", "SAD", "ANGRY"], default: "LIKE" }
    }]
}, { timestamps: true });

export default mongoose.model("Comment", commentSchema);
