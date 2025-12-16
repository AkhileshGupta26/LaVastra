import { useEffect, useState, useCallback } from "react";
import { getDesigns } from "../services/design.service";
import DesignCard from "../components/cards/DesignCard";
import { Search, SlidersHorizontal, X } from "lucide-react";


export default function Feed() {
    const [designs, setDesigns] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [priceRange, setPriceRange] = useState([0, 1000000]);

    // Pagination State
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Debounce the search input to avoid too many re-renders/fetches
    // We store the *actual* search term used for fetching separately if we want perfect debounce,
    // but for simplicity, we'll just debounce the fetch call itself or use a useEffect cleanup.

    const fetchDesigns = useCallback(async (isLoadMore = false) => {
        setLoading(true);
        try {
            const params = {
                search,
                category,
                minPrice: priceRange[0],
                maxPrice: priceRange[1],
                page: isLoadMore ? page + 1 : 1,
                limit: 9
            };

            const res = await getDesigns(params);

            // Backend now returns { designs: [], pagination: { ... } }
            const { designs: newDesigns, pagination } = res.data;

            if (isLoadMore) {
                setDesigns(prev => [...prev, ...newDesigns]);
                setPage(prev => prev + 1);
            } else {
                setDesigns(newDesigns);
                setPage(1);
            }

            setTotalPages(pagination.pages);

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [search, category, priceRange, page]);

    // Effect for Filters (Reset & Fetch)
    // We use a timeout to debounce the fetch when search/filters change
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchDesigns(false);
        }, 500);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, category, priceRange]);
    // We exclude 'page' here because 'page' changes via Load More, which calls fetch directly.
    // Also we exclude fetchDesigns to avoid infinite loops if it's not memoized perfectly with refs.

    return (
        <div className="max-w-7xl mx-auto px-6 py-10">
            <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
                <h1 className="text-3xl font-heading text-gold">Trending & All Collections</h1>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
                        <input
                            type="text"
                            placeholder="Search Couture..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-surface border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-gold/50 transition"
                        />
                    </div>
                    <button
                        onClick={() => setFiltersOpen(!filtersOpen)}
                        className={`p-2 rounded-full border border-white/10 transition ${filtersOpen ? 'bg-gold text-black' : 'bg-surface text-white hover:border-gold'}`}
                    >
                        <SlidersHorizontal size={20} />
                    </button>
                </div>
            </div>

            {/* Filter Panel */}
            {filtersOpen && (
                <div className="bg-surface border border-white/10 rounded-xl p-6 mb-8 animate-in fade-in slide-in-from-top-4">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-white">Filters</h3>
                        <button onClick={() => setFiltersOpen(false)} className="text-muted hover:text-white"><X size={18} /></button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm text-muted mb-2">Category</label>
                            <div className="flex flex-wrap gap-2">
                                {["All", "Lehenga", "Saree", "Gown", "Sherwani", "Accessories"].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setCategory(cat)}
                                        className={`px-4 py-1.5 rounded-full text-xs font-medium border transition ${category === cat
                                            ? "bg-gold text-black border-gold"
                                            : "bg-transparent text-muted border-white/10 hover:border-white/30"
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm text-muted mb-2">Price Range (₹0 - ₹{priceRange[1].toLocaleString()})</label>
                            <input
                                type="range"
                                min="0"
                                max="1000000"
                                step="1000"
                                value={priceRange[1]}
                                onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                                className="w-full h-2 bg-dark rounded-lg appearance-none cursor-pointer accent-gold"
                            />
                        </div>
                    </div>
                </div>
            )}

            {loading && designs.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="bg-surface rounded-2xl h-96 animate-pulse"></div>
                    ))}
                </div>
            ) : designs.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-muted text-lg">No designs found matching your criteria.</p>
                    <button
                        onClick={() => { setSearch(""); setCategory("All"); setPriceRange([0, 1000000]); }}
                        className="mt-4 text-gold hover:underline"
                    >
                        Clear Filters
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {designs.map((d) => (
                            <DesignCard key={d._id} design={d} />
                        ))}
                    </div>

                    {page < totalPages && (
                        <div className="flex justify-center mt-12">
                            <button
                                onClick={() => fetchDesigns(true)}
                                disabled={loading}
                                className="px-8 py-3 bg-surface border border-white/10 text-white font-bold rounded-xl hover:bg-gold hover:text-black hover:border-gold transition disabled:opacity-50"
                            >
                                {loading ? "Loading..." : "Load More Designs"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
