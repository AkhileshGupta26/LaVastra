import { useState } from "react";
import { registerUser } from "../../services/auth.service";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MapPin, Navigation } from "lucide-react";

export default function Register() {
    const [form, setForm] = useState({});
    const navigate = useNavigate();

    const submit = async () => {
        const toastId = toast.loading("Creating account...");
        try {
            await registerUser(form);
            toast.success("Registration successful! Please login.", { id: toastId });
            navigate("/login");
        } catch {
            toast.error("Registration failed. Email might be engaged.", { id: toastId });
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 bg-surface p-8 rounded-2xl shadow-2xl border border-white/5">
            <h2 className="text-3xl mb-2 font-heading text-gold">Create Account</h2>
            <p className="text-muted mb-6">Join as a Designer or Bride/Groom</p>

            <input
                placeholder="Name"
                className="w-full mb-3 px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input
                placeholder="Email"
                className="w-full mb-3 px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <input
                type="password"
                placeholder="Password"
                className="w-full mb-3 px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <div className="relative mb-6">
                <select
                    className="w-full px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white appearance-none transition-all cursor-pointer"
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    defaultValue=""
                >
                    <option value="" disabled>Select your role</option>
                    <option value="USER">User (Bride/Groom)</option>
                    <option value="DESIGNER">Designer</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gold">
                    ▼
                </div>
            </div>

            {/* Location Section */}
            <div className="mb-6 p-4 bg-dark/50 rounded-xl border border-white/5">
                <label className="text-gray-400 text-sm mb-2 block">Location (Optional)</label>
                <div className="flex gap-2 mb-3">
                    <button
                        onClick={() => {
                            if (!navigator.geolocation) return toast.error("Not supported");
                            const tId = toast.loading("Locating...");
                            navigator.geolocation.getCurrentPosition(
                                (pos) => {
                                    setForm(prev => ({
                                        ...prev,
                                        address: "Auto-Detected", // Set address field
                                        location: {
                                            type: "Point",
                                            coordinates: [pos.coords.longitude, pos.coords.latitude]
                                        }
                                    }));
                                    toast.success("Location Found!", { id: tId });
                                },
                                (err) => {
                                    console.error(err);
                                    toast.error("Permission denied or unavailable", { id: tId });
                                },
                                { enableHighAccuracy: true } // Requested improvement
                            );
                        }}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold border transition flex items-center justify-center gap-2 ${form.location?.coordinates ? "bg-green-500/20 border-green-500 text-green-400" : "bg-surface border-white/10 text-muted hover:text-white"}`}
                    >
                        <Navigation size={14} /> {form.location?.coordinates ? "Detected" : "Auto-Detect"}
                    </button>
                    <button
                        onClick={() => setForm(prev => ({ ...prev, manualLoc: !prev.manualLoc }))}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold border transition flex items-center justify-center gap-2 ${form.manualLoc ? "bg-gold/20 border-gold text-gold" : "bg-surface border-white/10 text-muted hover:text-white"}`}
                    >
                        <MapPin size={14} /> Manual
                    </button>
                </div>

                {form.manualLoc && (
                    <input
                        placeholder="Enter City / Address"
                        className="w-full px-4 py-2 rounded-lg bg-black/20 border border-white/10 focus:border-gold outline-none text-white text-sm"
                        value={form.address || ""}
                        onChange={(e) => setForm(prev => ({
                            ...prev,
                            address: e.target.value
                        }))}
                    />
                )}
            </div>

            <button
                onClick={submit}
                className="w-full bg-gold text-black py-4 rounded-xl font-bold hover:bg-white transition-all transform hover:scale-[1.02]"
            >
                Register
            </button>

            <p className="mt-6 text-center text-muted text-sm">
                Already have an account? <a href="/login" className="text-gold hover:underline font-medium">Login</a>
            </p>
        </div>
    );
}
