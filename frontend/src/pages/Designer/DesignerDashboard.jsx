import { useEffect, useState } from "react";
import UploadDesign from "./UploadDesign";
import { getDesignerOrders, updateOrderStatus } from "../../services/order.service";
import { getDesignsByDesigner, deleteDesign } from "../../services/design.service";
import { updateUserProfile } from "../../services/auth.service";
import { ShoppingBag, Loader, LayoutGrid, Plus, Edit, Trash2, X, Settings, Store, MapPin, Navigation } from "lucide-react";
import { useAuth } from "../../store/auth.store";
import toast from "react-hot-toast";

export default function DesignerDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("orders"); // orders | portfolio | profile

    // Orders State
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    // Designs State
    const [designs, setDesigns] = useState([]);
    const [loadingDesigns, setLoadingDesigns] = useState(false);
    const [editingDesign, setEditingDesign] = useState(null); // Design object to edit

    // Profile State
    const [profileData, setProfileData] = useState({
        shopName: user?.shopName || "",
        shopDescription: user?.shopDescription || "",
        shopLogo: user?.shopLogo || "",
        shopCover: user?.shopCover || ""
    });
    const [updatingProfile, setUpdatingProfile] = useState(false);

    // Sync profile data when user loads
    useEffect(() => {
        if (user) {
            setProfileData({
                shopName: user.shopName || "",
                shopDescription: user.shopDescription || "",
                shopLogo: user.shopLogo || "",
                shopCover: user.shopCover || "",
                address: user.address || "",
                location: user.location || {}
            });
        }
    }, [user]);

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        if (activeTab === "portfolio" && user) {
            fetchDesigns();
        }
    }, [activeTab, user]);

    const fetchOrders = () => {
        getDesignerOrders()
            .then((res) => setOrders(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoadingOrders(false));
    };

    const fetchDesigns = () => {
        setLoadingDesigns(true);
        getDesignsByDesigner(user._id)
            .then((res) => setDesigns(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoadingDesigns(false));
    };

    const handleDeleteDesign = async (id) => {
        if (!window.confirm("Are you sure you want to delete this design?")) return;
        try {
            await deleteDesign(id);
            toast.success("Design deleted");
            setDesigns(designs.filter(d => d._id !== id));
        } catch (err) {
            toast.error("Failed to delete design");
        }
    };

    const handleUpdateProfile = async () => {
        setUpdatingProfile(true);
        try {
            await updateUserProfile(profileData);
            toast.success("Shop Profile updated successfully!");
        } catch (err) {
            toast.error("Failed to update profile");
        } finally {
            setUpdatingProfile(false);
        }
    }

    return (
        <div className="max-w-7xl mx-auto p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h1 className="text-3xl font-heading text-gold">Designer Dashboard</h1>

                {/* Tabs */}
                <div className="flex bg-surface p-1 rounded-xl border border-white/5">
                    <button
                        onClick={() => setActiveTab("orders")}
                        className={`px-6 py-2 rounded-lg font-bold text-sm transition ${activeTab === "orders" ? "bg-gold text-black" : "text-muted hover:text-white"}`}
                    >
                        Orders
                    </button>
                    <button
                        onClick={() => setActiveTab("portfolio")}
                        className={`px-6 py-2 rounded-lg font-bold text-sm transition ${activeTab === "portfolio" ? "bg-gold text-black" : "text-muted hover:text-white"}`}
                    >
                        My Portfolio
                    </button>
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`px-6 py-2 rounded-lg font-bold text-sm transition ${activeTab === "profile" ? "bg-gold text-black" : "text-muted hover:text-white"}`}
                    >
                        Shop Settings
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Context Sensitive */}
                <div className="lg:col-span-1">
                    {activeTab === "portfolio" ? (
                        <UploadDesign
                            initialData={editingDesign}
                            isEditMode={!!editingDesign}
                            onSuccess={() => {
                                fetchDesigns();
                                setEditingDesign(null);
                            }}
                            onCancel={() => setEditingDesign(null)}
                        />
                    ) : activeTab === "profile" ? (
                        // Context for Profile (Preview or Tips)
                        <div className="bg-surface p-6 rounded-2xl border border-white/5 sticky top-24">
                            <h2 className="text-xl font-heading text-white mb-4">Shop Preview</h2>
                            <div className="bg-white rounded-xl overflow-hidden shadow-lg p-4">
                                <div className="h-20 bg-gray-200 rounded-lg mb-4 bg-cover bg-center" style={{ backgroundImage: `url(${profileData.shopCover || 'https://via.placeholder.com/400x150'})` }}></div>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gray-300 rounded-full bg-cover bg-center border-2 border-white" style={{ backgroundImage: `url(${profileData.shopLogo || 'https://via.placeholder.com/100'})` }}></div>
                                    <div>
                                        <p className="font-bold text-black text-sm">{profileData.shopName || "Your Shop Name"}</p>
                                        <p className="text-xs text-gray-500 line-clamp-2">{profileData.shopDescription || "Your shop description will appear here..."}</p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-muted mt-4">This is how your shop card might appear to users properly.</p>
                        </div>
                    ) : (
                        // Quick Stats for Orders
                        <div className="bg-surface p-6 rounded-2xl border border-white/5 sticky top-24">
                            <h2 className="text-xl font-heading text-white mb-6">Quick Overview</h2>
                            <div className="space-y-4">
                                <div className="bg-dark p-4 rounded-xl flex justify-between items-center">
                                    <span className="text-muted">Total Orders</span>
                                    <span className="text-xl font-bold text-gold">{orders.length}</span>
                                </div>
                                <div className="bg-dark p-4 rounded-xl flex justify-between items-center">
                                    <span className="text-muted">Pending</span>
                                    <span className="text-xl font-bold text-white">{orders.filter(o => o.status === 'REQUESTED').length}</span>
                                </div>
                                <div className="bg-dark p-4 rounded-xl flex justify-between items-center">
                                    <span className="text-muted">Completed</span>
                                    <span className="text-xl font-bold text-green-400">{orders.filter(o => o.status === 'DELIVERED').length}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Main Content */}
                <div className="lg:col-span-2 space-y-8">

                    {activeTab === "orders" && (
                        <div className="bg-surface p-6 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3 mb-6">
                                <ShoppingBag className="text-gold" />
                                <h2 className="text-2xl font-heading text-white">Received Orders</h2>
                            </div>

                            {loadingOrders ? (
                                <div className="flex justify-center p-8">
                                    <Loader className="animate-spin text-gold" />
                                </div>
                            ) : orders.length === 0 ? (
                                <div className="text-center p-8 text-muted bg-dark/50 rounded-xl border border-white/5">
                                    <p>No orders yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {orders.map((order) => (
                                        <OrderManagementCard key={order._id} order={order} />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "portfolio" && (
                        <div className="bg-surface p-6 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3 mb-6">
                                <LayoutGrid className="text-gold" />
                                <h2 className="text-2xl font-heading text-white">My Designs</h2>
                            </div>

                            {loadingDesigns ? (
                                <div className="flex justify-center p-8">
                                    <Loader className="animate-spin text-gold" />
                                </div>
                            ) : designs.length === 0 ? (
                                <div className="text-center p-8 text-muted bg-dark/50 rounded-xl border border-white/5">
                                    <p>No designs uploaded yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {designs.map((design) => (
                                        <div key={design._id} className="bg-dark rounded-xl overflow-hidden border border-white/5 group hover:border-gold/30 transition">
                                            <div className="relative h-48">
                                                <img src={design.images[0]} alt={design.title} className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={() => setEditingDesign(design)}
                                                        className="bg-white text-black p-2 rounded-full hover:bg-gold transition"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteDesign(design._id)}
                                                        className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                                {design.isPremium && <span className="absolute top-2 right-2 bg-gold text-black text-[10px] font-bold px-2 py-0.5 rounded">PREMIUM</span>}
                                            </div>
                                            <div className="p-4">
                                                <h3 className="font-bold text-white truncate">{design.title}</h3>
                                                <p className="text-gold text-sm font-medium">₹{design.price.toLocaleString()}</p>
                                                <div className="flex justify-between items-center mt-3 text-xs text-muted">
                                                    <span className="flex items-center gap-1">❤️ {design.likes?.length || 0}</span>
                                                    <span className="flex items-center gap-1">💬 {design.comments?.length || 0}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "profile" && (
                        <div className="bg-surface p-6 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3 mb-6">
                                <Settings className="text-gold" />
                                <h2 className="text-2xl font-heading text-white">Shop Settings</h2>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">Shop Name</label>
                                    <input
                                        type="text"
                                        value={profileData.shopName}
                                        onChange={(e) => setProfileData({ ...profileData, shopName: e.target.value })}
                                        className="w-full bg-dark border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none"
                                        placeholder="e.g. Royal Ethics"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 block mb-2">Shop Description / Bio</label>
                                    <textarea
                                        value={profileData.shopDescription}
                                        onChange={(e) => setProfileData({ ...profileData, shopDescription: e.target.value })}
                                        className="w-full bg-dark border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none h-32"
                                        placeholder="Tell customers about your brand..."
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-400 block mb-2">Logo URL</label>
                                        <input
                                            type="text"
                                            value={profileData.shopLogo}
                                            onChange={(e) => setProfileData({ ...profileData, shopLogo: e.target.value })}
                                            className="w-full bg-dark border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none"
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-400 block mb-2">Cover Image URL</label>
                                        <input
                                            type="text"
                                            value={profileData.shopCover}
                                            onChange={(e) => setProfileData({ ...profileData, shopCover: e.target.value })}
                                            className="w-full bg-dark border border-white/10 rounded-lg px-4 py-3 text-white focus:border-gold outline-none"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>

                                {/* Location Section for Designers */}
                                <div className="bg-dark/30 p-4 rounded-xl border border-white/5">
                                    <label className="text-sm text-gray-400 block mb-2 font-bold flex items-center gap-2"><MapPin size={14} /> Shop / Studio Location</label>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    if (!navigator.geolocation) return toast.error("Not supported");
                                                    const tId = toast.loading("Locating studio...");
                                                    navigator.geolocation.getCurrentPosition(
                                                        (pos) => {
                                                            setProfileData(prev => ({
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
                                                className={`flex-1 py-2 rounded-lg text-sm font-bold border transition flex items-center justify-center gap-2 ${profileData.location?.coordinates?.length ? "bg-green-500/20 border-green-500 text-green-400" : "bg-surface border-white/10 text-muted hover:text-white"}`}
                                            >
                                                <Navigation size={14} /> {profileData.location?.coordinates?.length ? "Location Set" : "Auto-Detect"}
                                            </button>
                                        </div>
                                        <input
                                            placeholder="Enter complete Studio Address"
                                            value={profileData.address || ""}
                                            onChange={(e) => setProfileData(prev => ({
                                                ...prev,
                                                address: e.target.value
                                            }))}
                                            className="w-full px-4 py-3 rounded-lg bg-black/20 border border-white/10 focus:border-gold outline-none text-white text-sm"
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleUpdateProfile}
                                    disabled={updatingProfile}
                                    className="bg-gold text-black font-bold py-3 px-8 rounded-xl hover:bg-white transition flex items-center gap-2 disabled:opacity-50"
                                >
                                    {updatingProfile ? <Loader className="animate-spin" size={20} /> : <Store size={20} />}
                                    Save Shop Details
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function OrderManagementCard({ order }) {
    const [status, setStatus] = useState(order.status);
    const [trackingId, setTrackingId] = useState(order.trackingId || "");
    const [updating, setUpdating] = useState(false);
    const [showMeasurements, setShowMeasurements] = useState(false);

    const handleUpdateWithStatus = async (newStatus) => {
        setUpdating(true);
        try {
            await updateOrderStatus(order._id, newStatus || status, trackingId);
            toast.success("Order status updated!");
        } catch (err) {
            toast.error("Failed to update status");
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="bg-dark p-6 rounded-xl border border-white/5 flex flex-col md:flex-row gap-6">
            <div className="flex gap-4 flex-1">
                <img
                    src={order.designId?.images?.[0] || ""}
                    className="w-20 h-20 rounded-lg object-cover bg-surface"
                    alt="Design"
                />
                <div>
                    <p className="font-bold text-white text-lg">{order.designId?.title}</p>
                    <p className="text-gold font-bold">₹{order.price?.toLocaleString() || order.designId?.price?.toLocaleString()}</p>
                    <p className="text-sm text-gray-400 mt-1">Client: {order.userId?.name}</p>
                    {order.message && <p className="text-xs text-muted mt-1 italic">"{order.message}"</p>}

                    {/* Measurement Button */}
                    <button
                        onClick={() => setShowMeasurements(true)}
                        className="text-xs text-gold border border-gold/30 rounded px-2 py-1 mt-2 hover:bg-gold hover:text-black transition flex items-center gap-1"
                    >
                        <Edit size={12} /> View Measurements
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-3 min-w-[250px]">
                {/* Delivery Location Display */}
                {order.deliveryAddress && (
                    <div className="bg-surface p-3 rounded-lg border border-white/10 mb-2">
                        <p className="text-xs text-muted uppercase tracking-wider font-bold mb-1 flex items-center gap-1"><MapPin size={10} /> Delivery Address</p>
                        <p className="text-sm text-white">{order.deliveryAddress}</p>
                        {order.deliveryLocation?.coordinates?.length > 0 && (
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${order.deliveryLocation.coordinates[1]},${order.deliveryLocation.coordinates[0]}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-gold hover:underline mt-1 block"
                            >
                                View on Map
                            </a>
                        )}
                    </div>
                )}
                {status === 'REQUESTED' ? (
                    <div className="flex gap-2 mb-2">
                        <button
                            onClick={() => { setStatus('ACCEPTED'); handleUpdateWithStatus('ACCEPTED'); }}
                            className="flex-1 bg-green-500/20 text-green-400 border border-green-500/20 hover:bg-green-500 hover:text-black font-bold py-2 rounded-lg text-sm transition"
                        >
                            Accept
                        </button>
                        <button
                            onClick={() => { setStatus('CANCELLED'); handleUpdateWithStatus('CANCELLED'); }}
                            className="flex-1 bg-red-500/20 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white font-bold py-2 rounded-lg text-sm transition"
                        >
                            Reject
                        </button>
                    </div>
                ) : (
                    <>
                        <label className="text-xs text-muted uppercase tracking-wider font-bold">Update Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="bg-surface border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-gold outline-none"
                        >
                            <option value="REQUESTED" disabled>REQUESTED</option>
                            <option value="ACCEPTED">ACCEPTED</option>
                            <option value="MEASUREMENTS_PENDING">MEASUREMENTS PENDING</option>
                            <option value="IN_PRODUCTION">IN PRODUCTION</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="DELIVERED">DELIVERED</option>
                            <option value="CANCELLED">CANCELLED</option>
                        </select>
                    </>
                )}

                {status === 'SHIPPED' && (
                    <input
                        type="text"
                        placeholder="Tracking ID"
                        value={trackingId}
                        onChange={(e) => setTrackingId(e.target.value)}
                        className="bg-surface border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-gold outline-none"
                    />
                )}

                {status !== 'REQUESTED' && (
                    <button
                        onClick={() => handleUpdateWithStatus(status)}
                        disabled={updating || (status === order.status && trackingId === (order.trackingId || ""))}
                        className="bg-gold text-black font-bold py-2 rounded-lg text-sm hover:bg-white transition disabled:opacity-50"
                    >
                        {updating ? "Updating..." : "Update Order"}
                    </button>
                )}
            </div>

            {/* Measurement Modal */}
            {showMeasurements && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
                    <div className="bg-surface w-full max-w-sm rounded-2xl border border-white/10 p-6 relative animate-in fade-in zoom-in duration-300">
                        <button onClick={() => setShowMeasurements(false)} className="absolute top-4 right-4 text-muted hover:text-white"><X size={20} /></button>
                        <h3 className="text-xl font-heading text-gold mb-4">Client Measurements</h3>

                        {order.measurements ? (
                            <div className="space-y-3">
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-muted">Bust</span>
                                    <span className="text-white font-bold">{order.measurements.bust || "N/A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-muted">Waist</span>
                                    <span className="text-white font-bold">{order.measurements.waist || "N/A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-muted">Hips</span>
                                    <span className="text-white font-bold">{order.measurements.hips || "N/A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-muted">Height</span>
                                    <span className="text-white font-bold">{order.measurements.height || "N/A"}</span>
                                </div>
                                <div className="pt-2">
                                    <span className="text-muted text-xs block mb-1">Notes</span>
                                    <p className="text-white text-sm bg-dark p-3 rounded-lg max-h-32 overflow-y-auto">{order.measurements.notes || "No notes."}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted text-center py-4">No measurements provided for this order.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
