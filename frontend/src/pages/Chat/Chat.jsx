import { useState, useEffect, useRef } from "react";
import { useAuth } from "../../store/auth.store";
import { getMyChats, getMessages, getSocket, toggleBlock, deleteChat } from "../../services/chat.service";
import { Send, Image, DollarSign, X, Check, CheckCheck, ShieldBan, Lock, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useParams, useNavigate } from "react-router-dom";

export default function Chat() {
    const { user } = useAuth();
    const { chatId } = useParams();
    const navigate = useNavigate();
    const socket = getSocket();

    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [offerAmount, setOfferAmount] = useState("");
    const [showOfferModal, setShowOfferModal] = useState(false);

    const messagesEndRef = useRef(null);

    // Initial Load
    useEffect(() => {
        const loadChats = async () => {
            try {
                const res = await getMyChats();
                setChats(res.data);

                // If URL has chatId, set it as active
                if (chatId) {
                    const current = res.data.find(c => c._id === chatId);
                    if (current) setActiveChat(current);
                }
            } catch (err) {
                console.error("Failed to load chats", err);
            }
        };
        loadChats();
    }, [chatId]);

    // Load Messages when Active Chat changes
    useEffect(() => {
        if (!activeChat) return;

        const loadMessages = async () => {
            try {
                const res = await getMessages(activeChat._id);
                setMessages(res.data);
                socket.emit("joinChat", activeChat._id);
            } catch (err) {
                console.error("Failed to load messages", err);
            }
        };
        loadMessages();

        // Listen for new messages
        const handleNewMessage = (msg) => {
            setMessages(prev => [...prev, msg]);
            scrollToBottom();
        };

        const handleOfferUpdate = (updatedMsg) => {
            setMessages(prev => prev.map(m => m._id === updatedMsg._id ? updatedMsg : m));
        };

        const handleError = (data) => {
            toast.error(data.message);
        };

        socket.on("receiveMessage", handleNewMessage);
        socket.on("offerUpdated", handleOfferUpdate);
        socket.on("error", handleError);

        return () => {
            socket.off("receiveMessage", handleNewMessage);
            socket.off("offerUpdated", handleOfferUpdate);
            socket.off("error", handleError);
        };
    }, [activeChat]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const sendMessage = (type = "TEXT", offerVal = null) => {
        if (!text.trim() && type === "TEXT") return;

        const payload = {
            chatId: activeChat._id,
            senderId: user._id,
            text: text,
            type,
            offerAmount: offerVal
        };

        socket.emit("sendMessage", payload);
        setText("");
        setShowOfferModal(false);
    };

    const handleOfferResponse = (messageId, status) => {
        socket.emit("respondOffer", { messageId, status, chatId: activeChat._id });
    };

    const handleBlockToggle = async () => {
        try {
            const res = await toggleBlock(activeChat._id);
            // Refresh chats to get updated block status
            const updatedChats = await getMyChats();
            setChats(updatedChats.data);

            // Update active chat locally
            const updatedActive = updatedChats.data.find(c => c._id === activeChat._id);
            setActiveChat(updatedActive);

            toast.success(res.data.message);
        } catch (err) {
            toast.error("Failed to update block status");
        }
    };

    const getOtherParticipant = (chat) => {
        return chat.participants.find(p => p._id !== user._id);
    };

    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const checkDelete = () => {
        setShowDeleteModal(true);
    };

    const confirmDelete = async (type) => {
        if (type === "EVERYONE" && !window.confirm("Are you sure? This will delete the conversation for BOTH users permanently.")) return;

        try {
            await deleteChat(activeChat._id, type);
            setChats(prev => prev.filter(c => c._id !== activeChat._id));
            setActiveChat(null);
            setShowDeleteModal(false);
            navigate("/chat");
            toast.success(type === "EVERYONE" ? "Conversation deleted for everyone" : "Conversation removed from your list");
        } catch (err) {
            toast.error("Failed to delete chat");
        }
    };

    const isBlocked = activeChat?.blockedBy;
    const isBlockedByMe = activeChat?.blockedBy && user?._id && activeChat.blockedBy.toString() === user._id.toString();

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 h-[calc(100vh-80px)]">
            <div className="bg-surface border border-white/5 rounded-2xl overflow-hidden flex h-full shadow-2xl">

                {/* Sidebar - Chat List */}
                <div className={`w-full md:w-80 bg-dark/50 border-r border-white/5 flex flex-col ${activeChat ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b border-white/5">
                        <h2 className="text-xl font-heading text-gold">Messages</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {chats.map(chat => {
                            const other = getOtherParticipant(chat);
                            return (
                                <div
                                    key={chat._id}
                                    onClick={() => { setActiveChat(chat); navigate(`/chat/${chat._id}`); }}
                                    className={`p-4 border-b border-white/5 cursor-pointer hover:bg-white/5 transition flex gap-3 items-center ${activeChat?._id === chat._id ? "bg-white/5 border-l-4 border-l-gold" : ""}`}
                                >
                                    <div className="w-12 h-12 rounded-full bg-surface border border-white/10 flex items-center justify-center overflow-hidden">
                                        {other?.shopLogo ? <img src={other.shopLogo} className="w-full h-full object-cover" /> : <span className="text-gold font-bold text-lg">{other?.name[0]}</span>}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-white truncate">{other?.shopName || other?.name}</h4>
                                        <p className="text-xs text-muted truncate">{chat.lastMessage}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className={`flex-1 flex flex-col bg-black/40 ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
                    {activeChat ? (
                        <>
                            {/* Header */}
                            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-dark/80 backdrop-blur-md">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setActiveChat(null)} className="md:hidden text-muted hover:text-white"><X /></button>
                                    <div className="w-10 h-10 rounded-full bg-surface border border-white/10 flex items-center justify-center overflow-hidden">
                                        {getOtherParticipant(activeChat)?.shopLogo ? <img src={getOtherParticipant(activeChat).shopLogo} className="w-full h-full object-cover" /> : <span className="text-gold font-bold">{getOtherParticipant(activeChat)?.name[0]}</span>}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{getOtherParticipant(activeChat)?.shopName || getOtherParticipant(activeChat)?.name}</h3>
                                        {isBlocked ? (
                                            <span className="text-xs text-red-500 flex items-center gap-1"><ShieldBan size={12} /> {isBlockedByMe ? "Blocked by you" : "Blocked"}</span>
                                        ) : (
                                            <span className="text-xs text-green-400 flex items-center gap-1">● Online</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    {user.role === 'USER' && !isBlocked && (
                                        <button
                                            onClick={() => setShowOfferModal(true)}
                                            className="bg-gold/10 text-gold border border-gold/30 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-gold hover:text-black transition"
                                        >
                                            <DollarSign size={16} /> Make Offer
                                        </button>
                                    )}

                                    {/* Delete Chat */}
                                    <button
                                        onClick={checkDelete}
                                        className="bg-white/5 text-muted hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition"
                                        title="Delete Conversation"
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    {/* Security/Block Options */}
                                    <button
                                        onClick={handleBlockToggle}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 transition ${isBlockedByMe ? "bg-red-500 text-white" : "bg-white/5 text-muted hover:bg-white/10 hover:text-white"}`}
                                        title={isBlockedByMe ? "Unblock User" : "Block User"}
                                    >
                                        <ShieldBan size={16} />
                                        {isBlockedByMe ? "Unblock" : "Block"}
                                    </button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.map((msg, idx) => {
                                    const isMe = msg.senderId._id === user._id || msg.senderId === user._id;
                                    return (
                                        <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[80%] md:max-w-[60%] rounded-2xl p-4 ${isMe ? 'bg-gold text-black rounded-tr-none' : 'bg-surface border border-white/10 text-white rounded-tl-none'}`}>

                                                {msg.type === "OFFER" ? (
                                                    <div className="text-center">
                                                        <p className="text-xs uppercase tracking-wide opacity-70 mb-1 font-bold">Price Offer</p>
                                                        <p className="text-2xl font-bold mb-3">₹{msg.offerAmount?.toLocaleString()}</p>

                                                        <div className="flex gap-2 justify-center">
                                                            {msg.offerStatus === "PENDING" ? (
                                                                user.role === "DESIGNER" && !isMe ? (
                                                                    <>
                                                                        <button onClick={() => handleOfferResponse(msg._id, "ACCEPTED")} className="bg-green-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg hover:scale-105 transition">Accept</button>
                                                                        <button onClick={() => handleOfferResponse(msg._id, "REJECTED")} className="bg-red-500 text-white px-3 py-1 rounded text-sm font-bold shadow-lg hover:scale-105 transition">Reject</button>
                                                                    </>
                                                                ) : (
                                                                    <span className="bg-black/10 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">⏳ Pending Response</span>
                                                                )
                                                            ) : msg.offerStatus === "ACCEPTED" ? (
                                                                <div className="flex flex-col items-center">
                                                                    <span className="bg-green-500/20 text-green-700 px-3 py-1 rounded font-bold flex items-center gap-1 border border-green-500/20 mb-2"><CheckCheck size={14} /> Offer Accepted</span>
                                                                    <div className="bg-green-500/10 p-2 rounded w-full border border-green-500/20">
                                                                        <p className="text-xs font-bold text-green-800">Deal Done! 🎉</p>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="bg-red-500/20 text-red-700 px-3 py-1 rounded font-bold flex items-center gap-1 border border-red-500/20"><X size={14} /> Offer Rejected</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p>{msg.text}</p>
                                                )}

                                                <span className={`text-[10px] block mt-1 opacity-60 ${isMe ? 'text-black' : 'text-gray-400'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-4 bg-dark/80 backdrop-blur-md border-t border-white/5">
                                {isBlocked ? (
                                    <div className="flex items-center justify-center p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 gap-2">
                                        <Lock size={16} />
                                        <span className="font-bold text-sm">This conversation is blocked. You cannot send messages.</span>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={text}
                                            onChange={(e) => setText(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                            placeholder="Type a message..."
                                            className="flex-1 bg-surface border border-white/10 rounded-full px-5 py-3 text-white focus:border-gold outline-none transition"
                                        />
                                        <button
                                            onClick={() => sendMessage()}
                                            disabled={!text.trim()}
                                            className="w-12 h-12 rounded-full bg-gold text-black flex items-center justify-center hover:bg-white transition disabled:opacity-50"
                                        >
                                            <Send size={20} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted">
                            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-4">
                                <Send size={32} opacity={0.5} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Your Conversations</h3>
                            <p>Select a chat or start negotiating with a designer.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Offer Modal */}
            {showOfferModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-surface w-full max-w-sm rounded-2xl border border-white/10 p-6 relative">
                        <button onClick={() => setShowOfferModal(false)} className="absolute top-4 right-4 text-muted hover:text-white"><X size={20} /></button>
                        <h3 className="text-xl font-heading text-gold mb-2">Make an Offer</h3>
                        <p className="text-sm text-muted mb-4">Suggest a price for your custom requirement.</p>

                        <div className="relative mb-4">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gold font-bold">₹</span>
                            <input
                                type="number"
                                placeholder="Enter Amount"
                                value={offerAmount}
                                onChange={(e) => setOfferAmount(e.target.value)}
                                className="w-full bg-dark border border-white/10 rounded-lg pl-8 pr-4 py-3 text-white focus:border-gold outline-none font-bold text-lg"
                            />
                        </div>

                        <button
                            onClick={() => sendMessage("OFFER", offerAmount)}
                            disabled={!offerAmount}
                            className="w-full bg-gold text-black font-bold py-3 rounded-lg hover:bg-white transition disabled:opacity-50"
                        >
                            Send Offer
                        </button>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-surface w-full max-w-sm rounded-2xl border border-white/10 p-6 relative">
                        <button onClick={() => setShowDeleteModal(false)} className="absolute top-4 right-4 text-muted hover:text-white"><X size={20} /></button>
                        <h3 className="text-xl font-heading text-red-500 mb-2 flex items-center gap-2"><Trash2 size={20} /> Delete Conversation</h3>
                        <p className="text-sm text-muted mb-6">How do you want to delete this chat?</p>

                        <div className="space-y-3">
                            <button
                                onClick={() => confirmDelete("ME")}
                                className="w-full bg-white/5 border border-white/10 text-white font-bold py-3 rounded-lg hover:bg-white/10 transition flex items-center justify-between px-4"
                            >
                                <span>Delete for Me</span>
                                <span className="text-xs text-muted font-normal">Hides from list</span>
                            </button>

                            <button
                                onClick={() => confirmDelete("EVERYONE")}
                                className="w-full bg-red-500/10 border border-red-500/20 text-red-500 font-bold py-3 rounded-lg hover:bg-red-500/20 transition flex items-center justify-between px-4"
                            >
                                <span>Delete for Everyone</span>
                                <span className="text-xs text-red-400 font-normal">Permanent</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
