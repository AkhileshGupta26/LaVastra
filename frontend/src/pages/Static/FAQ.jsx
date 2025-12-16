import { useState } from "react";
import { Plus, Minus, HelpCircle } from "lucide-react";

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState(0);

    const faqs = [
        {
            question: "How do I place a custom order?",
            answer: "Simply browse our collection, select a design you love, and click 'Buy Now' to initiate a request. You can also chat directly with the designer to discuss specific measurements and customization details before finalizing."
        },
        {
            question: "Are the designers verified?",
            answer: "Yes. Every designer on LaVastra undergoes a strict verification process to ensure authenticity, quality of craftsmanship, and reliability. Look for the 'Verified' badge on their profile."
        },
        {
            question: "What payment methods do you accept?",
            answer: "We support all major credit/debit cards, UPI, and net banking. For high-value custom couture, we offer a secure escrow-like payment release system to ensure your satisfaction."
        },
        {
            question: "Can I return or exchange a custom outfit?",
            answer: "Custom-made outfits are tailored specifically to your measurements and cannot be returned. However, if there are fitting issues or defects, our designers are committed to rigorous alteration policies to ensure the perfect fit."
        },
        {
            question: "How long does delivery take?",
            answer: "Delivery timelines vary by designer and complexity of the outfit. Typically, custom bridal wear takes 4-8 weeks. You will receive real-time updates on your order status through your dashboard."
        },
        {
            question: "I am a designer. How can I join?",
            answer: "We'd love to have you! Click the 'Designer Join' button in the navigation bar to register. Once your portfolio is reviewed and verified, you can start showcasing your creations to a global audience."
        }
    ];

    return (
        <div className="min-h-screen bg-dark py-20 px-6 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-heading text-gold mb-6">Frequently Asked Questions</h1>
                    <p className="text-muted text-lg">Everything you need to know about your royal experience.</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <div
                            key={index}
                            className={`bg-surface border ${openIndex === index ? 'border-gold' : 'border-white/5'} rounded-2xl overflow-hidden transition-all duration-300`}
                        >
                            <button
                                onClick={() => setOpenIndex(index === openIndex ? -1 : index)}
                                className="w-full flex items-center justify-between p-6 text-left"
                            >
                                <span className={`font-bold text-lg ${openIndex === index ? 'text-gold' : 'text-white'}`}>
                                    {faq.question}
                                </span>
                                <span className={`p-2 rounded-full ${openIndex === index ? 'bg-gold text-black' : 'bg-white/5 text-muted'}`}>
                                    {openIndex === index ? <Minus size={20} /> : <Plus size={20} />}
                                </span>
                            </button>

                            <div
                                className={`px-6 overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-40 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
                            >
                                <p className="text-gray-400 leading-relaxed">
                                    {faq.answer}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-16 text-center">
                    <p className="text-muted mb-4">Still have questions?</p>
                    <a href="/contact" className="inline-flex items-center gap-2 text-gold hover:text-white transition font-medium">
                        <HelpCircle size={18} /> Contact Support
                    </a>
                </div>
            </div>
        </div>
    );
}
