import { useEffect, useState } from "react";
import { useAuth } from "../../store/auth.store";
import { getUserOrders, updateOrderStatus } from "../../services/order.service";
import { User, ShoppingBag, Loader, Mail, Shield } from "lucide-react";
import toast from "react-hot-toast";

export default function UserProfile() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const cancelOrder = async (orderId) => {
        if (!window.confirm("Are you sure you want to cancel this request?")) return;
        const toastId = toast.loading("Cancelling request...");
        try {
            await updateOrderStatus(orderId, "CANCELLED");
            setOrders(orders.map(o => o._id === orderId ? { ...o, status: "CANCELLED" } : o));
            toast.success("Request cancelled", { id: toastId });
        } catch (err) {
            toast.error(err.response?.data?.error || "Failed to cancel", { id: toastId });
        }
    };

    useEffect(() => {
        if (user) {
            getUserOrders()
                .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
                .catch((err) => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [user]);

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark">
                <p className="text-gold">Loading Profile...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-10">
            <h1 className="text-3xl font-heading mb-8 text-gold">My Profile</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Profile Card */}
                <div className="md:col-span-1">
                    <div className="bg-surface rounded-2xl p-6 border border-white/10 sticky top-24">
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="w-24 h-24 bg-dark rounded-full border-2 border-gold flex items-center justify-center mb-4">
                                <span className="text-3xl font-bold text-gold">{user?.name?.[0]?.toUpperCase() || "U"}</span>
                            </div>
                            <h2 className="text-xl font-bold text-white">{user?.name || "User"}</h2>
                            <p className="text-muted text-sm">{user?.role || "GUEST"}</p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-dark/50 rounded-xl">
                                <Mail size={18} className="text-gold" />
                                <div className="overflow-hidden">
                                    <p className="text-xs text-muted">Email</p>
                                    <p className="text-sm text-white truncate">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-dark/50 rounded-xl">
                                <Shield size={18} className="text-gold" />
                                <div>
                                    <p className="text-xs text-muted">Account Status</p>
                                    <p className="text-sm text-green-400">Active</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Orders History */}
                <div className="md:col-span-2">
                    <div className="bg-surface rounded-2xl p-6 border border-white/10 h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <ShoppingBag className="text-gold" />
                            <h2 className="text-xl font-heading text-white">Order History</h2>
                        </div>

                        {loading ? (
                            <div className="flex justify-center p-8">
                                <Loader className="animate-spin text-gold" />
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="text-center p-12 bg-dark/30 rounded-xl border border-white/5 border-dashed">
                                <ShoppingBag size={48} className="mx-auto text-muted mb-4 opacity-50" />
                                <p className="text-muted">You haven't placed any orders yet.</p>
                                <a href="/feed" className="text-gold hover:underline mt-2 inline-block">Start Shopping</a>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {orders.map((order) => {
                                    const steps = ["REQUESTED", "ACCEPTED", "IN_PRODUCTION", "SHIPPED", "DELIVERED"];
                                    const currentStep = steps.indexOf(order.status) === -1 ? 0 : steps.indexOf(order.status);

                                    return (
                                        <div key={order._id} className="bg-dark p-6 rounded-2xl border border-white/5 hover:border-gold/30 transition group">
                                            {/* Header */}
                                            <div className="flex gap-4 mb-6">
                                                <img
                                                    src={order.designId?.images?.[0] || "https://via.placeholder.com/150"}
                                                    alt={order.designId?.title}
                                                    className="w-24 h-32 object-cover rounded-xl bg-surface"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h3 className="font-bold text-white text-lg">{order.designId?.title}</h3>
                                                            <p className="text-gold font-medium">₹{order.price?.toLocaleString() || order.designId?.price?.toLocaleString()}</p>
                                                        </div>
                                                        <div className="flex flex-col items-end gap-1">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${order.status === 'DELIVERED' ? 'bg-green-500/20 text-green-400' :
                                                                order.status === 'CANCELLED' ? 'bg-red-500/20 text-red-400' :
                                                                    'bg-gold/20 text-gold'
                                                                }`}>
                                                                {order.status.replace("_", " ")}
                                                            </span>
                                                            {order.trackingId && (
                                                                <span className="text-xs text-muted flex items-center gap-1">
                                                                    🚚 {order.trackingId}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p className="text-sm text-gray-400 mt-2 line-clamp-2">"{order.message}"</p>
                                                    <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                                                        <span>Designer: {order.designerId?.name}</span>
                                                        <span>•</span>
                                                        <span>Ordered on {new Date(order.createdAt).toLocaleDateString()}</span>
                                                        {order.paymentStatus === 'COMPLETED' && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="text-green-400">Paid</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Timeline */}
                                            <div className="relative pt-4 px-2">
                                                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/10 -translate-y-1/2 rounded-full"></div>
                                                <div
                                                    className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-gold to-yellow-200 -translate-y-1/2 rounded-full transition-all duration-1000"
                                                    style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
                                                ></div>

                                                <div className="relative flex justify-between">
                                                    {steps.map((step, index) => {
                                                        const isActive = index <= currentStep;
                                                        const isCurrent = index === currentStep;

                                                        return (
                                                            <div key={step} className="flex flex-col items-center gap-2 relative group-step">
                                                                <div className={`w-3 h-3 rounded-full border-2 transition-all duration-500 z-10 ${isActive ? "bg-gold border-gold scale-125" : "bg-dark border-white/20"
                                                                    } ${isCurrent ? "ring-4 ring-gold/20" : ""}`}></div>
                                                                <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${isActive ? "text-gold" : "text-white/20"
                                                                    }`}>
                                                                    {step === 'IN_PRODUCTION' ? 'MAKING' : step}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
