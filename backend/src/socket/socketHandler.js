import Message from "../models/Message.model.js";
import Chat from "../models/Chat.model.js";
import Order from "../models/Order.model.js";

export default function socketHandler(io) {
    io.on("connection", (socket) => {
        console.log("User Connected:", socket.id);

        // Join specific Chat Room
        socket.on("joinChat", (chatId) => {
            socket.join(chatId);
            console.log(`Socket ${socket.id} joined chat: ${chatId}`);
        });

        // Global User Room for Notifications
        socket.on("setupUser", (userId) => {
            socket.join(userId);
            console.log(`User ${userId} joined their notification room`);
        });

        // Handle Sending Message
        socket.on("sendMessage", async (data) => {
            const { chatId, senderId, text, type, offerAmount } = data;

            try {
                // Security Check: Is Chat Blocked? Is User Participant?
                const chat = await Chat.findById(chatId);
                if (!chat) return; // Or emit error

                if (chat.blockedBy) {
                    console.log(`Chat ${chatId} is blocked. Message rejected.`);
                    io.to(socket.id).emit("error", { message: "This conversation is blocked." });
                    return;
                }

                // Verify sender is participant (Basic security) - relying on client sending correct senderId is weak, 
                // but since we don't have socket auth middleware fully visible here, we assume basic checks. 
                // ideally verify token from socket handshake.

                if (!chat.participants.includes(senderId)) {
                    console.log(`Unauthorized sender ${senderId} for chat ${chatId}`);
                    return;
                }

                // Save to DB
                const newMessage = await Message.create({
                    chatId,
                    senderId,
                    text: text || (type === "OFFER" ? `Offer: ₹${offerAmount}` : "Sent an image"),
                    type: type || "TEXT",
                    offerAmount
                });

                // Update Chat Last Message & Revive Check (Remove from deletedFor if new message comes)
                await Chat.findByIdAndUpdate(chatId, {
                    lastMessage: newMessage.text,
                    updatedAt: new Date(),
                    $pull: { deletedFor: { $in: chat.participants } } // Revive for everyone
                });

                // Populate sender info for real-time update
                await newMessage.populate("senderId", "name shopName");

                // Broadcast to Room (for open chats)
                io.to(chatId).emit("receiveMessage", newMessage);

                // Also Emit Notification to the Receiver (if they are online but not in chat)
                // We need to know the Receiver ID. 
                // We have senderId. The chat participants has 2 people.
                // We need to fetch participants again if not available or just iterate.
                // Since we didn't populate participants fully in the first block, let's look at `chat`.
                // We fetched `chat` at start of function. 

                // Let's ensure we identify receiver
                const receiverId = chat.participants.find(p => p.toString() !== senderId);
                if (receiverId) {
                    io.to(receiverId.toString()).emit("notification", {
                        type: "MESSAGE",
                        text: `New message from ${senderId}`, // Ideally name
                        chatId
                    });
                }

            } catch (err) {
                console.error("Socket Message Error:", err);
            }
        });

        // Handle Offer Response (Accept/Reject)
        socket.on("respondOffer", async ({ messageId, status, chatId }) => {
            try {
                const updatedMessage = await Message.findByIdAndUpdate(
                    messageId,
                    { offerStatus: status },
                    { new: true }
                ).populate("senderId"); // Get sender info to know who made the offer

                if (status === "ACCEPTED") {
                    const chat = await Chat.findById(chatId);

                    // IF Offer is Accepted, Create an ORDER
                    // We need to know who is the 'Buyer' and who is 'Designer'
                    // The 'sender' of the offer is the one who PROPOSED the price.
                    // If Designer proposed, User accepted -> Order(User, Designer, Price)
                    // If User proposed, Designer accepted -> Order(User, Designer, Price)

                    // We assume participants[0] or [1]. We need to find which participant is the DESIGNER.
                    // This is a bit tricky without role info. Let's populate roles in Chat.
                    await chat.populate("participants");

                    const designer = chat.participants.find(p => p.role === "DESIGNER");
                    const user = chat.participants.find(p => p.role === "USER");

                    if (designer && user) {
                        // Create Custom Order
                        await Order.create({
                            userId: user._id,
                            designerId: designer._id,
                            price: updatedMessage.offerAmount,
                            status: "ACCEPTED", // Custom orders deal starts as accepted
                            orderType: "CUSTOM",
                            message: `Custom deal via chat: ${updatedMessage.text || 'Offer Accepted'}`
                        });

                        // Notify system or chat that Order is Created
                        const systemMsg = await Message.create({
                            chatId,
                            senderId: designer._id, // System message usually from admin, but here maybe from designer to be safe
                            text: "System: Order has been created automatically. Check your dashboard.",
                            type: "TEXT"
                        });

                        io.to(chatId).emit("receiveMessage", systemMsg);
                    }
                }

                io.to(chatId).emit("offerUpdated", updatedMessage);
            } catch (err) {
                console.error("Offer Response Error:", err);
            }
        });

        socket.on("disconnect", () => {
            console.log("User Disconnected:", socket.id);
        });
    });
}
