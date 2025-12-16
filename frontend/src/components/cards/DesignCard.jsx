import { Heart, MessageCircle, ShoppingBag, X, Send, Store } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { likeDesign, commentOnDesign, getDesignComments, reactToComment } from "../../services/design.service";
import { createOrder } from "../../services/order.service";
import { useAuth } from "../../store/auth.store";

const REACTION_ICONS = {
    LIKE: "👍",
    LOVE: "❤️",
    LAUGH: "😂",
    WOW: "😮",
    SAD: "😢",
    ANGRY: "😡"
};

export default function DesignCard({ design }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [liked, setLiked] = useState(design.likes?.includes(user?._id) || false);
    const [likesCount, setLikesCount] = useState(design.likes?.length || 0);
    const [showCommentModal, setShowCommentModal] = useState(false);
    const [comment, setComment] = useState("");
    const [comments, setComments] = useState([]);
    const [loadingComments, setLoadingComments] = useState(false);

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [processingPayment, setProcessingPayment] = useState(false);

    // Measurements State
    const [measurements, setMeasurements] = useState({
        bust: "",
        waist: "",
        hips: "",
        height: "",
        notes: ""
    });
    const [step, setStep] = useState(1); // 1: Measurements, 2: Payment

    const handleBuyClick = () => {
        if (!user) return toast.error("Please login to place an order");
        setStep(1); // Reset to measurements step
        setShowPaymentModal(true);
    };

    const processPayment = async () => {
        // Validate measurements if in step 1 (though we will separate UI)
        if (!measurements.bust || !measurements.waist || !measurements.hips || !measurements.height) {
            return toast.error("Please fill in basic measurements");
        }

        setProcessingPayment(true);
        const toastId = toast.loading("Processing secure payment...");

        // Mock Payment Gateway Delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        try {
            await createOrder({
                designerId: design.designerId._id,
                designId: design._id,
                message: measurements.notes || "I am interested in this design.",
                price: design.price,
                paymentStatus: "COMPLETED", // In real world, this comes from webhook
                measurements: measurements
            });

            toast.success("Order placed successfully! Track it in your profile.", { id: toastId });
            setShowPaymentModal(false);
        } catch (err) {
            toast.error("Payment failed. Please try again.", { id: toastId });
        } finally {
            setProcessingPayment(false);
        }
    };

    const handleLike = async () => {
        if (!user) return toast.error("Please login to like");
        try {
            await likeDesign(design._id);
            setLiked(!liked);
            setLikesCount(liked ? likesCount - 1 : likesCount + 1);
            if (!liked) toast.success("Added to favorites");
        } catch (err) {
            toast.error("Action failed");
        }
    };

    const fetchComments = async () => {
        setLoadingComments(true);
        try {
            const res = await getDesignComments(design._id);
            setComments(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingComments(false);
        }
    };

    const [replyingTo, setReplyingTo] = useState(null);

    const handleComment = async () => {
        if (!user) return toast.error("Please login to comment");
        if (!comment.trim()) return;

        try {
            const parentId = replyingTo ? replyingTo._id : null;
            const res = await commentOnDesign(design._id, comment, parentId);
            toast.success("Comment posted!");
            setComment("");
            setReplyingTo(null);

            // Add new comment to state
            setComments([
                // We mock the user and empty reactions for immediate feedback
                { ...res.data, userId: { _id: user._id, name: user.name }, reactions: [] },
                ...comments
            ]);
        } catch (err) {
            toast.error("Failed to post comment");
        }
    };

    const handleReaction = async (commentId, type) => {
        if (!user) return toast.error("Login to react");
        try {
            const res = await reactToComment(commentId, type);
            // Update reaction in local state
            setComments(comments.map(c =>
                c._id === commentId ? { ...c, reactions: res.data.reactions } : c
            ));
        } catch (err) {
            toast.error("Failed to react");
        }
    };

    // Load comments when modal opens
    useEffect(() => {
        if (showCommentModal) {
            fetchComments();
        }
    }, [showCommentModal]);

    return (
        <>
            {/* ... keeping existing Card UI ... */}
            <div className="bg-surface rounded-2xl overflow-hidden hover:scale-[1.02] transition shadow-lg border border-white/5 flex flex-col h-full">

                <div className="relative group">
                    <img
                        src={design.images[0]}
                        className="h-80 w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        alt={design.title}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    {design.isPremium && (
                        <span className="absolute top-3 right-3 bg-gold text-black text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            Premium
                        </span>
                    )}

                    <Link
                        to={`/shop/${design.designerId?._id}`}
                        className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md text-white/80 hover:text-gold hover:bg-black/80 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0"
                    >
                        <Store size={14} /> Visit Shop
                    </Link>
                </div>

                <div className="p-5 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-heading tracking-wide text-white">{design.title}</h3>
                        <p className="text-gold font-bold text-lg">
                            ₹{design.price.toLocaleString()}
                        </p>
                    </div>

                    {design.designerId?.verifiedDesigner && (
                        <p className="text-xs text-green-400 mb-4 flex items-center gap-1">
                            <span className="bg-green-400/10 p-1 rounded-full">✔</span> Verified Designer
                        </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between gap-2">

                        <div className="flex gap-2 items-center">
                            <button
                                onClick={handleLike}
                                className={`p-2 rounded-full transition flex items-center gap-1 ${liked ? "text-red-500 bg-red-500/10" : "text-muted hover:text-white hover:bg-white/5"}`}
                            >
                                <Heart size={20} fill={liked ? "currentColor" : "none"} />
                                <span className="text-xs">{likesCount}</span>
                            </button>
                            <button
                                onClick={() => setShowCommentModal(true)}
                                className="p-2 rounded-full text-muted hover:text-white hover:bg-white/5 transition flex items-center gap-1"
                            >
                                <MessageCircle size={20} />
                                <span className="text-xs">{design.commentsCount || 0}</span>
                            </button>
                        </div>

                        <button
                            onClick={handleBuyClick}
                            className="bg-white text-black py-2.5 px-4 rounded-full font-medium text-sm flex items-center justify-center gap-2 hover:bg-gold transition-colors shadow-lg"
                        >
                            <ShoppingBag size={16} />
                            Buy Now
                        </button>
                    </div>

                    <button
                        onClick={async () => {
                            if (!user) return toast.error("Login to message designer");
                            try {
                                const { startChat } = await import("../../services/chat.service");
                                const res = await startChat(design.designerId._id);
                                navigate(`/chat/${res.data._id}`);
                            } catch (err) {
                                console.error(err);
                                toast.error("Could not start chat");
                            }
                        }}
                        className="w-full mt-2 border border-white/10 text-muted text-xs py-2 rounded-full hover:bg-white/5 transition flex items-center justify-center gap-2"
                    >
                        <MessageCircle size={14} /> Message Designer
                    </button>
                </div>
            </div>

            {/* Enhanced Comment Modal with Nesting & Reactions */}
            {showCommentModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-surface w-full max-w-lg h-[600px] flex flex-col rounded-2xl border border-white/10 relative overflow-hidden">
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-dark/50">
                            <h3 className="text-lg font-heading text-gold">Comments</h3>
                            <button onClick={() => setShowCommentModal(false)} className="text-muted hover:text-white"><X size={20} /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            {loadingComments ? (
                                <p className="text-center text-muted text-sm my-10">Loading conversations...</p>
                            ) : comments.length === 0 ? (
                                <p className="text-center text-muted text-sm my-10">No comments yet. Be the first!</p>
                            ) : (
                                (() => {
                                    // Organize comments into threads
                                    const threads = comments.filter(c => !c.parentId);
                                    const getReplies = (parentId) => comments.filter(c => c.parentId === parentId);

                                    const CommentItem = ({ c, isReply = false }) => (
                                        <div className={`flex gap-3 ${isReply ? "ml-10 mt-3" : ""}`}>
                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-gold shrink-0">
                                                {c.userId?.name?.[0]?.toUpperCase() || "U"}
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-dark p-3 rounded-2xl rounded-tl-none border border-white/5 relative group">
                                                    <p className="text-xs text-gold font-bold mb-1">{c.userId?.name || "Unknown"}</p>
                                                    <p className="text-sm text-gray-300">{c.text}</p>

                                                    {/* Reactions Display */}
                                                    {c.reactions && c.reactions.length > 0 && (
                                                        <div className="absolute -bottom-3 right-2 bg-surface border border-white/10 rounded-full px-1.5 py-0.5 flex gap-1 shadow-sm text-[10px]">
                                                            {/* Simple unique reaction counter */}
                                                            {[...new Set(c.reactions.map(r => r.type))].map(type => (
                                                                <span key={type}>{REACTION_ICONS[type]}</span>
                                                            ))}
                                                            <span className="text-muted ml-1">{c.reactions.length}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex gap-4 mt-1 px-2 items-center">
                                                    {/* Reaction Picker Trigger */}
                                                    <div className="relative group/reaction">
                                                        <button className="text-xs text-muted hover:text-white font-medium transition">Like</button>

                                                        {/* Hover Reaction Picker */}
                                                        <div className="absolute bottom-full left-0 mb-2 hidden group-hover/reaction:flex bg-dark border border-white/10 rounded-full p-1 gap-1 shadow-lg animate-in slide-in-from-bottom-2 z-10">
                                                            {Object.entries(REACTION_ICONS).map(([key, icon]) => (
                                                                <button
                                                                    key={key}
                                                                    onClick={() => handleReaction(c._id, key)}
                                                                    className="hover:scale-125 transition p-1"
                                                                    title={key}
                                                                >
                                                                    {icon}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => setReplyingTo(c)}
                                                        className="text-xs text-muted hover:text-white font-medium"
                                                    >
                                                        Reply
                                                    </button>
                                                    <span className="text-[10px] text-muted">{new Date(c.createdAt).toLocaleDateString()}</span>
                                                </div>

                                                {/* Render Replies */}
                                                {!isReply && getReplies(c._id).map(reply => (
                                                    <CommentItem key={reply._id} c={reply} isReply={true} />
                                                ))}
                                            </div>
                                        </div>
                                    );

                                    return threads.map(c => <CommentItem key={c._id} c={c} />);
                                })()
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-white/10 bg-dark/50">
                            {replyingTo && (
                                <div className="flex justify-between items-center text-xs text-muted mb-2 px-2">
                                    <span>Replying to <span className="text-gold">@{replyingTo.userId?.name}</span></span>
                                    <button onClick={() => setReplyingTo(null)} className="hover:text-white"><X size={12} /></button>
                                </div>
                            )}
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 bg-dark border border-white/10 rounded-full px-4 py-2 text-white outline-none focus:border-gold text-sm"
                                    placeholder={replyingTo ? "Write a reply..." : "Add a comment..."}
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                                />
                                <button
                                    onClick={handleComment}
                                    className="bg-gold text-black p-2 rounded-full hover:bg-white transition disabled:opacity-50"
                                    disabled={!comment.trim()}
                                >
                                    <Send size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Measurement & Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
                    <div className="bg-surface w-full max-w-md rounded-2xl border border-white/10 p-6 relative animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto">
                        <button
                            onClick={() => setShowPaymentModal(false)}
                            className="absolute top-4 right-4 text-muted hover:text-white"
                        >
                            <X size={20} />
                        </button>

                        <div className="text-center mb-6">
                            <h3 className="text-2xl font-heading text-gold mb-2">{step === 1 ? "Your Measurements" : "Secure Checkout"}</h3>
                            <p className="text-muted text-sm">{step === 1 ? "Provide your details for a perfect fit" : `Complete purchase for ${design.title}`}</p>
                        </div>

                        {step === 1 ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs text-gold font-bold uppercase mb-1 block">Bust (in)</label>
                                        <input type="number" value={measurements.bust} onChange={e => setMeasurements({ ...measurements, bust: e.target.value })} className="w-full bg-dark border border-white/10 rounded-lg px-3 py-2 text-white focus:border-gold outline-none" placeholder="34" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gold font-bold uppercase mb-1 block">Waist (in)</label>
                                        <input type="number" value={measurements.waist} onChange={e => setMeasurements({ ...measurements, waist: e.target.value })} className="w-full bg-dark border border-white/10 rounded-lg px-3 py-2 text-white focus:border-gold outline-none" placeholder="28" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gold font-bold uppercase mb-1 block">Hips (in)</label>
                                        <input type="number" value={measurements.hips} onChange={e => setMeasurements({ ...measurements, hips: e.target.value })} className="w-full bg-dark border border-white/10 rounded-lg px-3 py-2 text-white focus:border-gold outline-none" placeholder="36" />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gold font-bold uppercase mb-1 block">Height (ft/cm)</label>
                                        <input type="text" value={measurements.height} onChange={e => setMeasurements({ ...measurements, height: e.target.value })} className="w-full bg-dark border border-white/10 rounded-lg px-3 py-2 text-white focus:border-gold outline-none" placeholder="5'6" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-gold font-bold uppercase mb-1 block">Special Notes</label>
                                    <textarea value={measurements.notes} onChange={e => setMeasurements({ ...measurements, notes: e.target.value })} className="w-full bg-dark border border-white/10 rounded-lg px-3 py-2 text-white focus:border-gold outline-none h-20" placeholder="Any specific requirements..."></textarea>
                                </div>
                                <button
                                    onClick={() => {
                                        if (!measurements.bust || !measurements.waist || !measurements.hips || !measurements.height) return toast.error("Please fill all dimensions");
                                        setStep(2);
                                    }}
                                    className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-gold transition mt-4"
                                >
                                    Proceed to Payment
                                </button>
                            </div>
                        ) : (
                            // Step 2: Payment
                            <div className="space-y-4">
                                <p className="text-3xl font-bold text-gold text-center mb-6">₹{design.price.toLocaleString()}</p>

                                <div className="bg-dark p-4 rounded-xl border border-white/10 flex items-center gap-4 opacity-50 cursor-not-allowed">
                                    <div className="w-12 h-8 bg-gray-600 rounded"></div>
                                    <span className="text-muted tracking-widest">•••• •••• •••• 4242</span>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="flex-1 border border-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/5 transition"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={processPayment}
                                        disabled={processingPayment}
                                        className="flex-[2] bg-gold text-black font-bold py-3 rounded-xl hover:bg-white transition flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {processingPayment ? <span className="animate-spin">⌛</span> : "Pay Securely"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
