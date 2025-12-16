import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { createServer } from "http";
import { Server } from "socket.io";
import socketHandler from "./socket/socketHandler.js";

dotenv.config();
connectDB();

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Init Socket Logic
socketHandler(io);

httpServer.listen(process.env.PORT || 5000, () => {
    console.log("Server (HTTP + Socket) running on port", process.env.PORT || 5000);
});
