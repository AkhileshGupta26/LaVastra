import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Mail, ArrowRight } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-surface border-t border-white/5 pt-20 pb-10 mt-20 relative overflow-hidden">
            {/* Decorative Top Line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-dark via-gold/50 to-dark"></div>

            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

                    {/* Brand Column */}
                    <div className="space-y-6">
                        <Link to="/" className="text-3xl font-heading text-gold block hover:opacity-80 transition">LaVastra</Link>
                        <p className="text-muted text-sm leading-relaxed">
                            Discover customized luxury wedding wear from India's verified designers.
                            Bridging the gap between heritage craftsmanship and modern brides.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted hover:bg-gold hover:text-black transition duration-300">
                                <Instagram size={18} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted hover:bg-gold hover:text-black transition duration-300">
                                <Facebook size={18} />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-muted hover:bg-gold hover:text-black transition duration-300">
                                <Twitter size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="font-bold text-white mb-6">Discovery</h4>
                        <ul className="space-y-4 text-muted text-sm">
                            <li><Link to="/feed" className="hover:text-gold transition flex items-center gap-2">Browse Designs</Link></li>
                            <li><Link to="/register" className="hover:text-gold transition flex items-center gap-2">For Designers</Link></li>
                            <li><Link to="/how-it-works" className="hover:text-gold transition flex items-center gap-2">How it Works</Link></li>
                            <li><Link to="/#shop-feed" className="hover:text-gold transition flex items-center gap-2">New Arrivals</Link></li>
                        </ul>
                    </div>

                    {/* Legal Links */}
                    <div>
                        <h4 className="font-bold text-white mb-6">Support</h4>
                        <ul className="space-y-4 text-muted text-sm">
                            <li><Link to="/contact" className="hover:text-gold transition flex items-center gap-2">Contact Us</Link></li>
                            <li><Link to="/privacy-policy" className="hover:text-gold transition flex items-center gap-2">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="hover:text-gold transition flex items-center gap-2">Terms of Service</Link></li>
                            <li><Link to="/faq" className="hover:text-gold transition flex items-center gap-2">FAQs</Link></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-bold text-white mb-6">Stay Updated</h4>
                        <p className="text-muted text-sm mb-4">Subscribe for exclusive designs and offers.</p>
                        <div className="relative">
                            <input
                                type="email"
                                placeholder="Email Address"
                                className="w-full bg-dark border border-white/10 rounded-full py-3 px-4 text-sm text-white focus:outline-none focus:border-gold transition"
                            />
                            <button className="absolute right-1 top-1 w-10 h-10 bg-gold rounded-full flex items-center justify-center text-black hover:scale-105 transition">
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted">
                    <p>© {new Date().getFullYear()} LaVastra Couture. All rights reserved.</p>
                    <div className="flex gap-6">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> System Operational</span>
                        <span>Made with ❤️ in India</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
