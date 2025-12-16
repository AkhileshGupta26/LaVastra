import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import designRoutes from "./routes/design.routes.js";
import orderRoutes from "./routes/order.routes.js";
import ratingRoutes from "./routes/rating.routes.js";
import chatRoutes from "./routes/chat.routes.js";

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Backend is running successfully" });
});


app.use("/api/auth", authRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/chats", chatRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || "Something went wrong";
    res.status(status).json({
        success: false,
        status,
        message,
        stack: process.env.NODE_ENV === "development" ? err.stack : {}
    });
});

export default app;
