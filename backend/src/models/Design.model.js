import mongoose from "mongoose";

const designSchema = new mongoose.Schema({
    designerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    title: String,
    price: Number,
    images: [String],
    isPremium: Boolean,
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

export default mongoose.model("Design", designSchema);
