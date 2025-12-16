import { useEffect, useState } from "react";
import { getUserOrders } from "../../services/order.service";
import { updateUserProfile } from "../../services/auth.service";
import { useAuth } from "../../store/auth.store";
import { Loader, Package, User, MapPin, Navigation, Save } from "lucide-react";
import toast from "react-hot-toast";

export default function UserDashboard() {
    const { user, login } = useAuth(); // Login used to update local user state
    const [activeTab, setActiveTab] = useState("ORDERS");

    // Order State
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    // Profile State
    const [locationMode, setLocationMode] = useState(false); // false=view, true=edit
    const [tempData, setTempData] = useState({ address: "", location: {} });

    useEffect(() => {
        if (activeTab === "ORDERS") {
            getUserOrders()
                .then(res => setOrders(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoadingOrders(false));
        }
    }, [activeTab]);

    const handleUpdateLocation = async () => {
        const tId = toast.loading("Updating profile...");
        try {
            await updateUserProfile(tempData);
            toast.success("Location updated!", { id: tId });
            setLocationMode(false);
            // Ideally force refresh user here
        } catch (err) {
            toast.error("Failed to update location", { id: tId });
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-heading text-gold mb-2">My Dashboard</h1>
                    <p className="text-muted">Manage your orders and profile settings.</p>
                </div>

                <div className="flex bg-surface p-1 rounded-xl border border-white/10 w-fit">
                    <button
                        onClick={() => setActiveTab("ORDERS")}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "ORDERS" ? "bg-gold text-black shadow-lg" : "text-muted hover:text-white"}`}
                    >
                        My Orders
                    </button>
                    <button
                        onClick={() => setActiveTab("PROFILE")}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition ${activeTab === "PROFILE" ? "bg-gold text-black shadow-lg" : "text-muted hover:text-white"}`}
                    >
                        Profile & Location
                    </button>
                </div>
            </div>

            {activeTab === "ORDERS" ? (
                loadingOrders ? (
                    <div className="flex justify-center p-20">
                        <Loader className="animate-spin text-gold" size={40} />
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center p-12 bg-surface rounded-2xl border border-white/5">
                        <Package size={48} className="mx-auto text-muted mb-4 opacity-50" />
                        <h3 className="text-xl font-bold text-white">No Orders Yet</h3>
                        <p className="text-muted mt-2">Start exploring designs or chat with designers to make a deal.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {orders.map(order => (
                            <div key={order._id} className="bg-surface p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-6 hover:border-gold/30 transition">
                                <div className="w-full md:w-32 h-32 bg-dark rounded-xl overflow-hidden">
                                    {order.designId?.images?.[0] ? (
                                        <img src={order.designId.images[0]} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gold font-bold bg-white/5">
                                            Custom
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="text-xl font-bold text-white">{order.designId?.title || "Custom Order"}</h3>
                                            <p className="text-sm text-gold">Designer: {order.designerId?.name || order.designerId?.shopName}</p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'DELIVERED' ? 'bg-green-500/20 text-green-400' :
                                            order.status === 'CANCELLED' ? 'bg-red-500/20 text-red-400' :
                                                'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {order.status.replace("_", " ")}
                                        </span>
                                    </div>

                                    <p className="text-2xl font-bold text-white mb-2">₹{order.price?.toLocaleString()}</p>

                                    {order.message && (
                                        <div className="bg-dark/50 p-3 rounded-lg border border-white/5 text-sm text-gray-300 mb-2">
                                            "{order.message}"
                                        </div>
                                    )}

                                    <div className="flex gap-4 text-xs text-muted mt-4">
                                        <span>Date: {new Date(order.createdAt).toLocaleDateString()}</span>
                                        {order.trackingId && <span className="text-white">Tracking: {order.trackingId}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : (
                <div className="max-w-2xl mx-auto bg-surface p-8 rounded-2xl border border-white/5">
                    {/* User Info Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-20 h-20 bg-dark rounded-full flex items-center justify-center text-gold text-3xl font-bold border border-white/10">
                            {user?.name?.[0]}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
                            <p className="text-muted">{user?.email}</p>
                        </div>
                    </div>

                    <div className="border-t border-white/5 pt-6">
                        <h3 className="text-xl font-heading text-gold mb-4 flex items-center gap-2"><MapPin size={20} /> Location Settings</h3>

                        {!locationMode ? (
                            <div className="bg-dark/50 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted mb-1">Current Location</p>
                                    <p className="text-white font-medium">
                                        {user?.address || (user?.location?.coordinates?.length ? "Lat/Long Detected" : "Not Set")}
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        setTempData({
                                            address: user?.address || "",
                                            location: user?.location || {}
                                        });
                                        setLocationMode(true);
                                    }}
                                    className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-bold transition"
                                >
                                    Change
                                </button>
                            </div>
                        ) : (
                            <div className="bg-dark/50 p-6 rounded-xl border border-white/5 space-y-4">
                                <p className="text-sm text-muted">Update your location</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            if (!navigator.geolocation) return toast.error("Not supported");
                                            const tId = toast.loading("Locating...");
                                            navigator.geolocation.getCurrentPosition(
                                                (pos) => {
                                                    setTempData(prev => ({
                                                        ...prev,
                                                        address: "Auto-Detected",
                                                        location: {
                                                            type: "Point",
                                                            coordinates: [pos.coords.longitude, pos.coords.latitude]
                                                        }
                                                    }));
                                                    toast.success("Location Found!", { id: tId });
                                                },
                                                (err) => {
                                                    console.error(err);
                                                    toast.error("Permission denied", { id: tId });
                                                },
                                                { enableHighAccuracy: true }
                                            );
                                        }}
                                        className={`flex-1 py-3 rounded-lg text-sm font-bold border transition flex items-center justify-center gap-2 ${tempData.location?.coordinates?.length ? "bg-green-500/20 border-green-500 text-green-400" : "bg-surface border-white/10 text-muted hover:text-white"}`}
                                    >
                                        <Navigation size={16} /> Auto-Detect
                                    </button>
                                </div>

                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"><MapPin size={16} /></span>
                                    <input
                                        placeholder="Or enter Address manually"
                                        value={tempData.address || ""}
                                        onChange={(e) => setTempData({ ...tempData, address: e.target.value })}
                                        className="w-full pl-10 pr-4 py-3 rounded-lg bg-black/20 border border-white/10 focus:border-gold outline-none text-white text-sm"
                                    />
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        onClick={handleUpdateLocation}
                                        className="flex-1 bg-gold text-black py-2 rounded-lg font-bold hover:bg-white transition flex items-center justify-center gap-2"
                                    >
                                        <Save size={16} /> Save Location
                                    </button>
                                    <button
                                        onClick={() => setLocationMode(false)}
                                        className="px-6 py-2 bg-white/5 text-muted hover:text-white rounded-lg font-bold transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
