import { useEffect, useState } from "react";
import api from "../services/api";
import DesignCard from "../components/cards/DesignCard";

export default function Home() {
    const [designs, setDesigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch all designs for the main page
        api.get("/designs")
            .then((res) => {
                // Handle new pagination format if present, or fallback to array
                const data = res.data.designs || res.data;
                setDesigns(Array.isArray(data) ? data : []);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            {/* Hero Section */}
            <section className="relative min-h-[80vh] flex items-center justify-center px-6 overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1587271407850-8d438913d2cd?q=80&w=2070&auto=format&fit=crop"
                        className="w-full h-full object-cover opacity-60 scale-105 animate-[pulse_10s_ease-in-out_infinite]"
                        alt="Luxury Wedding Background"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/40 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-b from-dark/60 via-transparent to-dark"></div>
                </div>

                <div className="relative z-10 text-center max-w-4xl animate-in fade-in slide-in-from-bottom-10 duration-1000">
                    <h1 className="text-5xl md:text-8xl mb-8 font-heading tracking-tight leading-tight drop-shadow-2xl">
                        LaVastra <span className="text-gold italic relative">
                            Couture
                            <span className="absolute -bottom-2 left-0 w-full h-1 bg-gold rounded-full opacity-50"></span>
                        </span>
                    </h1>
                    <p className="text-gray-200 text-xl md:text-2xl mb-12 font-light max-w-2xl mx-auto leading-relaxed tracking-wide drop-shadow-lg">
                        Where royal heritage meets modern luxury. Discover exclusive wedding wear from India's finest designers.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-6 justify-center">
                        <button onClick={() => document.getElementById('shop-feed').scrollIntoView({ behavior: 'smooth' })} className="px-10 py-4 bg-gold text-black rounded-full font-bold text-lg hover:bg-white hover:scale-105 transition shadow-[0_0_20px_rgba(201,162,77,0.3)]">
                            Explore Collection
                        </button>
                        <a href="/register" className="px-10 py-4 border border-white/20 bg-white/5 backdrop-blur-md rounded-full font-bold text-lg hover:bg-white/10 hover:border-gold transition">
                            Join as Designer
                        </a>
                    </div>
                </div>
            </section>



            {/* Shop Categories */}
            <section className="py-24 max-w-7xl mx-auto px-6">
                <h2 className="text-3xl font-heading text-center text-gold mb-16">Shop by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { name: "Lehengas", img: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?q=80&w=1887&auto=format&fit=crop" },
                        { name: "Sarees", img: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=1887&auto=format&fit=crop" },
                        { name: "Gowns", img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1983&auto=format&fit=crop" },
                        { name: "Sherwanis", img: "https://images.unsplash.com/photo-1586227740560-8cf2732c1531?q=80&w=1961&auto=format&fit=crop" }
                    ].map((cat, i) => (
                        <div key={i} className="relative h-80 rounded-2xl overflow-hidden group cursor-pointer border border-white/10">
                            <img src={cat.img} alt={cat.name} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 group-hover:opacity-90 transition"></div>
                            <div className="absolute bottom-6 left-6">
                                <h3 className="text-2xl font-bold text-white group-hover:text-gold transition">{cat.name}</h3>
                                <span className="text-sm text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300">Browse Collection &rarr;</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Main Feed Section */}
            <div id="shop-feed" className="max-w-7xl mx-auto px-6 py-10 border-t border-white/5">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-heading text-gold">Trending Now</h2>
                        <p className="text-muted mt-2">Most loved designs by our community</p>
                    </div>
                    <button className="text-white hover:text-gold transition">View All &rarr;</button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="bg-surface rounded-2xl h-96 animate-pulse"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {designs.map((d) => (
                            <DesignCard key={d._id} design={d} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
