import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    designerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    designId: { type: mongoose.Schema.Types.ObjectId, ref: 'Design' }, // Optional for custom orders
    orderType: { type: String, enum: ["STANDARD", "CUSTOM"], default: "STANDARD" },
    message: String,
    price: { type: Number, required: true },
    status: {
        type: String,
        enum: ["REQUESTED", "ACCEPTED", "MEASUREMENTS_PENDING", "IN_PRODUCTION", "SHIPPED", "DELIVERED", "CANCELLED"],
        default: "REQUESTED"
    },
    paymentStatus: {
        type: String,
        enum: ["PENDING", "COMPLETED", "FAILED", "REFUNDED"],
        default: "PENDING"
    },
    measurements: {
        bust: String,
        waist: String,
        hips: String,
        height: String,
        notes: String
    },
    // Snapshot of delivery details
    deliveryAddress: String,
    deliveryLocation: {
        type: { type: String, default: "Point" },
        coordinates: [Number]
    },
    trackingId: String
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
