import api from "./api";
import { io } from "socket.io-client";

let socket;

// Helper to get socket instance
export const getSocket = () => {
    if (!socket) {
        socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");
    }
    return socket;
};

// API Calls
export const getMyChats = async () => {
    return await api.get("/chats");
};

export const startChat = async (designerId) => {
    return await api.post("/chats", { designerId });
};

export const getMessages = async (chatId) => {
    return await api.get(`/chats/${chatId}/messages`);
};

export const toggleBlock = async (chatId) => {
    return await api.patch(`/chats/${chatId}/block`);
};

export const deleteChat = async (chatId, deleteType = "ME") => {
    return await api.delete(`/chats/${chatId}`, { data: { deleteType } });
};
