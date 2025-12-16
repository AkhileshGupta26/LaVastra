import { useState, useEffect } from "react";
import { createDesign, updateDesign } from "../../services/design.service";
import toast from "react-hot-toast";

export default function UploadDesign({ initialData = null, onSuccess, isEditMode = false, onCancel }) {
    const [form, setForm] = useState({
        title: "",
        price: "",
        images: "",
        isPremium: false
    });

    useEffect(() => {
        if (initialData) {
            setForm({
                title: initialData.title || "",
                price: initialData.price || "",
                images: initialData.images?.[0] || "",
                isPremium: initialData.isPremium || false
            });
        }
    }, [initialData]);

    const submit = async () => {
        if (!form.title || !form.price || !form.images) {
            return toast.error("Please fill all fields");
        }

        const toastId = toast.loading(isEditMode ? "Updating design..." : "Uploading design...");
        try {
            const payload = {
                title: form.title,
                price: Number(form.price),
                images: [form.images],
                isPremium: form.isPremium
            };

            if (isEditMode && initialData?._id) {
                await updateDesign(initialData._id, payload);
                toast.success("Design updated successfully!", { id: toastId });
            } else {
                await createDesign(payload);
                toast.success("Design uploaded successfully!", { id: toastId });
            }

            if (onSuccess) onSuccess();

            if (!isEditMode) {
                setForm({
                    title: "",
                    price: "",
                    images: "",
                    isPremium: false
                });
            }
        } catch (err) {
            toast.error(isEditMode ? "Update failed" : "Upload failed", { id: toastId });
        }
    };

    return (
        <div className="bg-surface p-8 rounded-2xl shadow-xl border border-white/5">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-heading text-gold">{isEditMode ? "Edit Design" : "Upload New Design"}</h2>
                {onCancel && (
                    <button onClick={onCancel} className="text-sm text-muted hover:text-white">Cancel</button>
                )}
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm text-muted mb-1">Design Title</label>
                    <input
                        placeholder="e.g. Royal Red Lehenga"
                        className="w-full px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm text-muted mb-1">Price (₹)</label>
                    <input
                        placeholder="e.g. 50000"
                        type="number"
                        className="w-full px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm text-muted mb-1">Image URL</label>
                    <input
                        placeholder="e.g. https://..."
                        className="w-full px-4 py-3 rounded-xl bg-dark border border-white/10 focus:border-gold outline-none text-white transition-all"
                        value={form.images}
                        onChange={(e) => setForm({ ...form, images: e.target.value })}
                    />
                </div>

                <label className="flex items-center gap-3 p-4 rounded-xl bg-dark/50 border border-white/5 cursor-pointer hover:border-gold/50 transition-all">
                    <input
                        type="checkbox"
                        className="w-5 h-5 accent-gold"
                        checked={form.isPremium}
                        onChange={(e) => setForm({ ...form, isPremium: e.target.checked })}
                    />
                    <span className="text-white">Mark as Premium Design</span>
                </label>

                <button
                    onClick={submit}
                    className="w-full mt-4 bg-gold text-black py-4 rounded-xl font-bold hover:bg-white transition-all transform hover:scale-[1.02]"
                >
                    {isEditMode ? "Update Design" : "Upload Design"}
                </button>
            </div>
        </div>
    );
}
