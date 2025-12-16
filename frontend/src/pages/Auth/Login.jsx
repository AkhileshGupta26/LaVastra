import { useState } from "react";
import { loginUser } from "../../services/auth.service";
import { useAuth } from "../../store/auth.store";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    const submit = async () => {
        const toastId = toast.loading("Logging in...");
        try {
            const res = await loginUser({ email, password });
            login(res.data);
            toast.success("Welcome back!", { id: toastId });

            if (res.data.user.role === "DESIGNER") {
                navigate("/");
            } else {
                navigate("/");
            }
        } catch (err) {
            toast.error("Invalid credentials", { id: toastId });
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 bg-surface p-8 rounded-2xl shadow-2xl border border-white/5">
            <h2 className="text-3xl mb-2 font-heading text-gold">Welcome Back</h2>
            <p className="text-muted mb-6">Please sign in to continue</p>

            <input
                className="w-full mb-3 px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                className="w-full mb-6 px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                type="password"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
            />

            <button
                onClick={submit}
                className="w-full bg-gold text-black py-4 rounded-xl font-bold hover:bg-white transition-all transform hover:scale-[1.02]"
            >
                Sign In
            </button>

            <p className="mt-6 text-center text-muted text-sm">
                New here? <a href="/register" className="text-gold hover:underline font-medium">Create an account</a>
            </p>
        </div>
    );
}
