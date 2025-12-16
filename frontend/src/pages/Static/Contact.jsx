import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export default function Contact() {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Mock submission
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1500)),
            {
                loading: 'Sending your message...',
                success: 'Message sent! We will reply shortly.',
                error: 'Could not send message.',
            }
        ).then(() => setFormData({ name: "", email: "", message: "" }));
    };

    return (
        <div className="min-h-screen bg-dark py-20 px-6">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">

                {/* Info Side */}
                <div className="flex flex-col justify-center">
                    <h1 className="text-5xl font-heading text-gold mb-6">Get in Touch</h1>
                    <p className="text-xl text-muted mb-10 font-light">
                        Have a question about a design? Need help with an order?
                        Our royal concierge team is here to assist you.
                    </p>

                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-surface border border-white/10 flex items-center justify-center text-gold">
                                <Mail />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">Email Us</h3>
                                <p className="text-muted">support@lavastra.com</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-surface border border-white/10 flex items-center justify-center text-gold">
                                <Phone />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">Call Us</h3>
                                <p className="text-muted">+91 98765 43210</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-surface border border-white/10 flex items-center justify-center text-gold">
                                <MapPin />
                            </div>
                            <div>
                                <h3 className="font-bold text-white">Visit Us</h3>
                                <p className="text-muted">LaVastra HQ, Fashion Avenue, Mumbai</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Side */}
                <div className="bg-surface p-8 md:p-10 rounded-3xl border border-white/5 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm text-muted mb-2">Your Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition"
                                placeholder="Enter your full name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-muted mb-2">Email Address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition"
                                placeholder="Enter your email"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-muted mb-2">Message</label>
                            <textarea
                                required
                                rows="4"
                                value={formData.message}
                                onChange={e => setFormData({ ...formData, message: e.target.value })}
                                className="w-full bg-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-gold outline-none transition resize-none"
                                placeholder="How can we help you?"
                            ></textarea>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-gold text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white transition"
                        >
                            <Send size={20} /> Send Message
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
}
