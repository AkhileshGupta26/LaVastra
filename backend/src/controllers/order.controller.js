import Order from "../models/Order.model.js";
import User from "../models/User.model.js";

export const createOrder = async (req, res) => {
    try {
        // Fetch user to get current location
        const currentUser = await User.findById(req.user.id);

        const order = await Order.create({
            ...req.body,
            userId: req.user.id,
            deliveryAddress: currentUser.address,
            deliveryLocation: currentUser.location
        });
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getDesignerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ designerId: req.user.id }).populate("userId", "name").populate("designId", "title price images");
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getUserOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id })
            .populate("designerId", "name email")
            .populate("designId", "title price images")
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const { status, trackingId } = req.body;

        // Ensure only the designer can update their orders
        const order = await Order.findOne({ _id: req.params.id, designerId: req.user.id });
        if (!order) return res.status(404).json({ error: "Order not found or unauthorized" });

        order.status = status;
        if (trackingId) order.trackingId = trackingId;

        await order.save();
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
