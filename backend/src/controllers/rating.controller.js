import Rating from "../models/Rating.model.js";
import User from "../models/User.model.js";

export const addRating = async (req, res) => {
    try {
        const rating = await Rating.create({
            ...req.body,
            userId: req.user.id
        });

        const ratings = await Rating.find({ designerId: req.body.designerId });
        const avg =
            ratings.reduce((a, b) => a + b.rating, 0) / ratings.length;

        await User.findByIdAndUpdate(req.body.designerId, { rating: avg });
        res.json(rating);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
