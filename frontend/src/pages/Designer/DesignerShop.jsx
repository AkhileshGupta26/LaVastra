import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getDesignsByDesigner } from "../../services/design.service";
import DesignCard from "../../components/cards/DesignCard";
import { Loader, BadgeCheck } from "lucide-react";

export default function DesignerShop() {
    const { id } = useParams();
    const [designs, setDesigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [designerName, setDesignerName] = useState("");
    const [isVerified, setIsVerified] = useState(false);

    useEffect(() => {
        getDesignsByDesigner(id)
            .then((res) => {
                setDesigns(res.data);
                if (res.data.length > 0) {
                    setDesignerName(res.data[0].designerId?.name);
                    setIsVerified(res.data[0].designerId?.verifiedDesigner);
                }
            })
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, [id]);

    return (
        <div className="max-w-7xl mx-auto px-6 py-10">
            {/* Header */}
            <div className="bg-surface rounded-2xl p-8 mb-10 border border-white/10 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                <div className="w-24 h-24 bg-dark rounded-full flex items-center justify-center border-2 border-gold text-4xl font-bold text-gold">
                    {designerName ? designerName[0] : "?"}
                </div>
                <div>
                    <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                        <h1 className="text-3xl font-heading text-white">{designerName || "Designer Shop"}</h1>
                        {isVerified && <BadgeCheck className="text-blue-400" size={24} />}
                    </div>
                    <p className="text-muted max-w-lg">Welcome to my exclusive couture collection. Explore my latest designs and find your perfect wedding attire.</p>
                </div>
            </div>

            <h2 className="text-2xl font-heading text-gold mb-6">Latest Collections</h2>

            {loading ? (
                <div className="flex justify-center p-20">
                    <Loader className="animate-spin text-gold" size={40} />
                </div>
            ) : designs.length === 0 ? (
                <div className="text-center py-20 bg-surface rounded-xl border border-white/5 border-dashed">
                    <p className="text-muted">No designs available yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {designs.map((d) => (
                        <DesignCard key={d._id} design={d} />
                    ))}
                </div>
            )}
        </div>
    );
}
