import Chat from "../models/Chat.model.js";
import Message from "../models/Message.model.js";
import User from "../models/User.model.js";

// Init or Get Chat between User and Designer
export const createOrGetChat = async (req, res) => {
    try {
        const { designerId } = req.body;
        const userId = req.user.id; // Logged in user

        if (!designerId) return res.status(400).json({ error: "Designer ID is required" });

        // Check if chat exists
        let chat = await Chat.findOne({
            participants: { $all: [userId, designerId] }
        }).populate("participants", "name email role shopLogo shopName");

        if (!chat) {
            chat = await Chat.create({
                participants: [userId, designerId],
                lastMessage: "Started a conversation"
            });
            chat = await chat.populate("participants", "name email role shopLogo shopName");
        } else {
            // Check if user previously deleted this chat, if so, revive it for them
            if (chat.deletedFor && chat.deletedFor.includes(userId)) {
                chat = await Chat.findByIdAndUpdate(chat._id, {
                    $pull: { deletedFor: userId }
                }, { new: true }).populate("participants", "name email role shopLogo shopName");
            }
        }

        res.json(chat);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get All Chats for User
export const getUserChats = async (req, res) => {
    try {
        const chats = await Chat.find({
            participants: { $in: [req.user.id] },
            deletedFor: { $ne: req.user.id } // Exclude if user deleted it
        })
            .populate("participants", "name email role shopLogo shopName")
            .sort({ updatedAt: -1 });

        res.json(chats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get Messages for a Chat
export const getChatMessages = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user.id;

        const chat = await Chat.findById(chatId);
        if (!chat) return res.status(404).json({ error: "Chat not found" });

        // If user deleted this chat, they shouldn't see old messages until it's revived
        if (chat.deletedFor.includes(userId)) {
            return res.json([]); // Return empty
        }

        const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Toggle Block Status
export const toggleBlockChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const userId = req.user.id;

        const chat = await Chat.findById(chatId);
        if (!chat) return res.status(404).json({ error: "Chat not found" });

        // Check if user is participant
        if (!chat.participants.includes(userId)) {
            return res.status(403).json({ error: "Not authorized" });
        }

        if (chat.blockedBy) {
            // Unblock only if you are the one who blocked it
            if (chat.blockedBy.toString() !== userId) {
                return res.status(403).json({ error: "You cannot unblock this chat" });
            }
            chat.blockedBy = null;
        } else {
            // Block
            chat.blockedBy = userId;
        }

        await chat.save();
        res.json({ message: "Chat block status updated", blockedBy: chat.blockedBy });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// Delete Chat and History
// Delete Chat (Supports "ME" or "EVERYONE")
export const deleteChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { deleteType } = req.body; // 'ME' or 'EVERYONE'
        const userId = req.user.id;

        const chat = await Chat.findById(chatId);
        if (!chat) return res.status(404).json({ error: "Chat not found" });

        if (!chat.participants.includes(userId)) {
            return res.status(403).json({ error: "Not authorized" });
        }

        if (deleteType === "EVERYONE") {
            // Permanent Delete for Both
            await Message.deleteMany({ chatId });
            await Chat.findByIdAndDelete(chatId);
            return res.json({ message: "Conversation deleted for everyone" });
        } else {
            // Delete for Me (Hide)
            if (!chat.deletedFor.includes(userId)) {
                chat.deletedFor.push(userId);
                await chat.save();
            }
            return res.json({ message: "Conversation deleted for you" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
