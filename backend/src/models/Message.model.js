import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String },
    type: {
        type: String,
        enum: ["TEXT", "OFFER", "IMAGE"],
        default: "TEXT"
    },
    offerAmount: { type: Number }, // Only if type is OFFER
    offerStatus: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REJECTED"],
        default: "PENDING"
    },
    // For future image support
    imageUrl: { type: String }
}, { timestamps: true });

export default mongoose.model("Message", messageSchema);
