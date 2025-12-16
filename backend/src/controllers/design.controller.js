import Design from "../models/Design.model.js";
import Comment from "../models/Comment.model.js";

// ... existing imports ...

export const createDesign = async (req, res) => {
    try {
        const design = await Design.create({
            ...req.body,
            designerId: req.user.id
        });
        res.json(design);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getAllDesigns = async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice, page = 1, limit = 9 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let matchStage = {};

        if (search) {
            matchStage.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (category && category !== "All") {
            matchStage.category = category;
        }

        if (minPrice || maxPrice) {
            matchStage.price = {};
            if (minPrice) matchStage.price.$gte = Number(minPrice);
            if (maxPrice) matchStage.price.$lte = Number(maxPrice);
        }

        const result = await Design.aggregate([
            { $match: matchStage },
            {
                $facet: {
                    metadata: [{ $count: "total" }],
                    data: [
                        { $sort: { createdAt: -1 } },
                        { $skip: skip },
                        { $limit: limitNum },
                        {
                            $lookup: {
                                from: "users",
                                localField: "designerId",
                                foreignField: "_id",
                                as: "designer"
                            }
                        },
                        { $unwind: "$designer" },
                        {
                            $lookup: {
                                from: "comments",
                                localField: "_id",
                                foreignField: "designId",
                                as: "comments"
                            }
                        },
                        {
                            $project: {
                                _id: 1,
                                title: 1,
                                price: 1,
                                images: 1,
                                isPremium: 1,
                                cardType: 1,
                                description: 1,
                                category: 1,
                                likes: 1,
                                createdAt: 1,
                                "designerId": {
                                    _id: "$designer._id",
                                    name: "$designer.name",
                                    verifiedDesigner: "$designer.verifiedDesigner"
                                },
                                commentsCount: { $size: "$comments" }
                            }
                        }
                    ]
                }
            }
        ]);

        const designs = result[0].data;
        const total = result[0].metadata[0] ? result[0].metadata[0].total : 0;

        res.json({
            designs,
            pagination: {
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum)
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getDesignsByDesigner = async (req, res) => {
    try {
        const designs = await Design.find({ designerId: req.params.id }).populate("designerId", "name verifiedDesigner");
        res.json(designs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const likeDesign = async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);
        if (!design.likes.includes(req.user.id)) {
            design.likes.push(req.user.id);
            await design.save();
        } else {
            design.likes.pull(req.user.id);
            await design.save();
        }
        res.json(design);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const commentOnDesign = async (req, res) => {
    try {
        const { text, parentId } = req.body;
        const comment = await Comment.create({
            userId: req.user.id,
            designId: req.params.id,
            text,
            parentId: parentId || null
        });

        // Populate user immediately for frontend
        await comment.populate("userId", "name");

        res.json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getDesignComments = async (req, res) => {
    try {
        // Fetch all comments, frontend will structure them
        const comments = await Comment.find({ designId: req.params.id })
            .populate("userId", "name")
            .sort({ createdAt: 1 }); // Oldest first is usually better for forums, but Newest for social. 
        // For nested, keeping chronological helps.
        res.json(comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const toggleReaction = async (req, res) => {
    try {
        const { type } = req.body; // e.g., "LOVE", "LAUGH"
        const comment = await Comment.findById(req.params.id);

        if (!comment) return res.status(404).json({ error: "Comment not found" });

        // Check if user already reacted
        const existingReactionIndex = comment.reactions.findIndex(r => r.userId.toString() === req.user.id);

        if (existingReactionIndex > -1) {
            // If clicking same reaction -> Remove it (Toggle off)
            if (comment.reactions[existingReactionIndex].type === type) {
                comment.reactions.splice(existingReactionIndex, 1);
            } else {
                // Change reaction type
                comment.reactions[existingReactionIndex].type = type;
            }
        } else {
            // Add new reaction
            comment.reactions.push({ userId: req.user.id, type });
        }

        await comment.save();
        res.json(comment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
export const updateDesign = async (req, res) => {
    try {
        const design = await Design.findOne({ _id: req.params.id, designerId: req.user.id });
        if (!design) return res.status(404).json({ error: "Design not found or unauthorized" });

        Object.assign(design, req.body);
        await design.save();
        res.json(design);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const deleteDesign = async (req, res) => {
    try {
        const design = await Design.findOneAndDelete({ _id: req.params.id, designerId: req.user.id });
        if (!design) return res.status(404).json({ error: "Design not found or unauthorized" });
        res.json({ message: "Design deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
