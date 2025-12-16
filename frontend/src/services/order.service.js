import api from "./api";

// Create a new order (with price snapshot)
export const createOrder = async (orderData) => {
    return api.post("/orders", orderData);
};

// Get orders for a specific user
export const getUserOrders = async () => {
    return api.get("/orders/my-orders");
};

// Get orders for a designer
export const getDesignerOrders = async () => {
    return api.get("/orders/designer");
};

// Update order status (Designer only)
export const updateOrderStatus = async (orderId, status, trackingId) => {
    return api.patch(`/orders/${orderId}/status`, { status, trackingId });
};
