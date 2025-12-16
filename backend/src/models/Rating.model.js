import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    designerId: mongoose.Schema.Types.ObjectId,
    rating: Number,
    review: String
});

export default mongoose.model("Rating", ratingSchema);
