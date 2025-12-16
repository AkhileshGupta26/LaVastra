import { Search, MessageCircle, ShoppingBag, Truck } from "lucide-react";

export default function HowItWorks() {
    const steps = [
        {
            icon: <Search size={40} className="text-gold" />,
            title: "Discover Unique Couture",
            desc: "Browse through our curated collection of designs from India's verified luxury designers. Filter by style, price, or designer to find your perfect match."
        },
        {
            icon: <MessageCircle size={40} className="text-gold" />,
            title: "Connect with Designers",
            desc: "Have a specific customization in mind? Chat directly with designers, ask questions, and request modifications to create a truly one-of-a-kind piece."
        },
        {
            icon: <ShoppingBag size={40} className="text-gold" />,
            title: "Place Your Order",
            desc: "Once you found 'the one', place your order securely. Designers will confirm your specifications and begin crafting your dream outfit."
        },
        {
            icon: <Truck size={40} className="text-gold" />,
            title: "Royal Delivery",
            desc: "Sit back and relax. Your custom couture will be crafted with premium materials and delivered straight to your doorstep, ready for your big day."
        }
    ];

    return (
        <div className="min-h-screen bg-dark">
            {/* Hero */}
            <div className="relative py-24 px-6 text-center overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1545959788-c1752e25dc32?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-dark/50 via-dark to-dark"></div>

                <div className="relative z-10">
                    <h1 className="text-5xl font-heading text-gold mb-6">How LaVastra Works</h1>
                    <p className="text-xl text-muted max-w-2xl mx-auto font-light">
                        Your journey from inspiration to reality, simplified. Experience the seamless blend of tradition and technology.
                    </p>
                </div>
            </div>

            {/* Steps Grid */}
            <div className="max-w-7xl mx-auto px-6 pb-24">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, index) => (
                        <div key={index} className="bg-surface p-8 rounded-2xl border border-white/5 hover:border-gold/30 transition-all duration-300 group hover:-translate-y-2">
                            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:bg-gold/10 transition">
                                {step.icon}
                            </div>
                            <h3 className="text-xl font-heading text-white mb-3">{step.title}</h3>
                            <p className="text-muted text-sm leading-relaxed">
                                {step.desc}
                            </p>
                        </div>
                    ))}
                </div>

                {/* CTA */}
                <div className="mt-20 text-center">
                    <a href="/feed" className="inline-block bg-gold text-black px-10 py-4 rounded-full font-bold hover:bg-white transition shadow-lg shadow-gold/20">
                        Start Browsing Now
                    </a>
                </div>
            </div>
        </div>
    );
}
