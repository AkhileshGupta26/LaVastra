import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function Legal({ type }) {
    const isPrivacy = type === "privacy";
    const title = isPrivacy ? "Privacy Policy" : "Terms of Service";
    const year = new Date().getFullYear();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [type]);

    return (
        <div className="min-h-screen bg-dark py-20 px-6 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cube-coat.png')] opacity-5 pointer-events-none"></div>

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-heading text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-gold to-yellow-200 mb-4">{title}</h1>
                    <div className="h-1 w-24 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto"></div>
                </div>

                <div className="relative group">
                    {/* Gradient Border Effect */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-gold/50 via-white/10 to-gold/50 rounded-2xl opacity-70 blur-sm group-hover:opacity-100 transition duration-1000"></div>

                    <div className="relative bg-surface rounded-2xl p-8 md:p-12 border border-white/10 shadow-2xl backdrop-blur-xl">
                        {/* Decorative Corner */}
                        <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-gold/30 rounded-tl-2xl"></div>
                        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-gold/30 rounded-br-2xl"></div>

                        <div className="space-y-10 text-gray-300 leading-relaxed font-light">
                            <div className="flex justify-between items-center border-b border-white/5 pb-6">
                                <p className="text-sm text-gold tracking-widest uppercase">Official Document</p>
                                <p className="text-sm text-muted">Last Updated: December {year}</p>
                            </div>

                            {isPrivacy ? (
                                <>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">01</span> Information We Collect
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">We collect information you provide directly to us, such as when you create an account, update your profile, make a purchase, or communicate with us. This is strictly used to provide reliable couture services.</p>
                                    </section>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">02</span> How We Use Information
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">We use the information we collect to operate, maintain, and provide you with the features and functionality of the Service, including facilitating connections between users and verified designers.</p>
                                    </section>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">03</span> Data Security
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">We implement commercially reasonable security measures to protect the security of your information both online and offline.</p>
                                    </section>
                                </>
                            ) : (
                                <>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">01</span> Acceptance of Terms
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">By accessing or using LaVastra, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not access the Service.</p>
                                    </section>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">02</span> User Accounts
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms.</p>
                                    </section>
                                    <section>
                                        <h2 className="text-2xl font-heading text-white mb-4 flex items-center gap-3">
                                            <span className="text-gold text-sm opacity-50">03</span> Custom Orders
                                        </h2>
                                        <p className="pl-8 border-l-2 border-white/5">All custom orders are subject to acceptance by the designer. Timelines and final specifications are to be agreed upon directly between the buyer and the designer.</p>
                                    </section>
                                </>
                            )}

                            <section className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                                <p>For any questions regarding this {isPrivacy ? "policy" : "agreement"}, please contact us.</p>
                                <a href="mailto:legal@lavastra.com" className="text-gold hover:text-white transition font-medium border-b border-gold hover:border-white pb-1">legal@lavastra.com</a>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
