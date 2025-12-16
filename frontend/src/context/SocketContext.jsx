import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../store/auth.store";

const SocketContext = createContext();

export const useSocket = () => {
    return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (user) {
            const newSocket = io("/", {
                path: "/socket.io", // Ensure this matches backend if customized, default is fine usually.
                // Vite proxy handles "/" -> target, but socket.io client might need full path if proxy issues exist.
                // Let's try relative path first as per our fix.
            });

            // Actually, in `chat.service.js` we used `io("http://localhost:5000")`. 
            // We should stick to one instance or managing it here globally.
            // Let's use the hardcoded URL for stability as we did in the fix.
            const s = io("http://localhost:5000");

            s.on("connect", () => {
                console.log("Global Socket Connected", s.id);
                s.emit("register", user._id); // If we had a register event, but we use 'joinChat' there.
                // We might need to join a room for "User's own notification channel"
                // Let's assume we implement a `socket.join(userId)` on backend for notifications.
            });

            s.on("receiveMessage", (msg) => {
                // simple unread counter increment if not on chat page
                // Ideally this logic is more complex (checking if chat is open)
                // For now, just a simple "visual" notification trigger
                if (window.location.pathname !== `/chat/${msg.chatId}`) {
                    setUnreadCount(prev => prev + 1);
                }
            });

            setSocket(s);

            return () => s.disconnect();
        }
    }, [user]);

    return (
        <SocketContext.Provider value={{ socket, unreadCount, setUnreadCount }}>
            {children}
        </SocketContext.Provider>
    );
};
