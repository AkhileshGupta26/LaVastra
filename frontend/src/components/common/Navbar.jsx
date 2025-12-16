import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/auth.store";
import { User, LogOut } from "lucide-react";
import toast from "react-hot-toast";

import { useSocket } from "../../context/SocketContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { unreadCount } = useSocket();

    return (
        <nav className="sticky top-0 z-50 bg-dark/80 backdrop-blur-md border-b border-white/5 shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                <Link to="/" className="text-2xl font-heading text-gold tracking-wide hover:opacity-90 transition">
                    LaVastra
                </Link>

                <div className="flex items-center gap-8 text-sm font-medium">
                    <Link to="/feed" className="text-gray-300 hover:text-gold transition">Explore</Link>
                    {user && (
                        <Link to="/chat" className="text-gray-300 hover:text-gold transition relative">
                            Messages
                            {unreadCount > 0 && (
                                <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                                    {unreadCount}
                                </span>
                            )}
                        </Link>
                    )}

                    {!user ? (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-white hover:text-gold transition font-medium">Login</Link>

                            {/* Special Designer Join Section */}
                            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                                <span className="hidden lg:block text-xs text-muted">Are you a designer?</span>
                                <Link
                                    to="/register?role=designer"
                                    className="bg-gradient-to-r from-gold to-yellow-200 text-black px-5 py-2 rounded-full font-bold text-xs uppercase tracking-wide hover:shadow-[0_0_15px_rgba(201,162,77,0.5)] transition-all transform hover:-translate-y-0.5"
                                >
                                    Join as Designer
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-6">

                            <div
                                onClick={() => {
                                    const role = user.role?.toUpperCase();
                                    if (role === "DESIGNER") {
                                        navigate("/designer");
                                    } else {
                                        navigate("/user");
                                    }
                                }}
                                className="relative z-10 flex items-center gap-3 group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition"
                            >
                                <div className="bg-surface p-2 rounded-full border border-white/10 group-hover:border-gold transition">
                                    <User size={20} className="text-gold" />
                                </div>
                                <div className="text-left hidden sm:block">
                                    <p className="text-white text-xs leading-tight">Welcome,</p>
                                    <p className="text-muted text-xs uppercase tracking-wider">{user?.name || "User"}</p>
                                </div>
                            </div>

                            <button
                                onClick={logout}
                                className="text-white/50 hover:text-red-400 transition"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav >
    );
}
