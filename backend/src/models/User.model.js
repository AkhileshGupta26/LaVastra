import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, enum: ["USER", "DESIGNER"], default: "USER" },
    verifiedDesigner: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    // Shop Branding
    shopName: String,
    shopDescription: String,
    shopLogo: String,
    shopCover: String,
    shopCover: String,

    // Location & Contact
    address: String, // Manual address text
    location: {      // GeoJSON for Map/Distance (Optional)
        type: { type: String, enum: ['Point'] },
        coordinates: { type: [Number], index: '2dsphere' }
    }
}, { timestamps: true });

// Make geospatial index sparse so it doesn't fail if location is missing/incomplete
userSchema.index({ location: "2dsphere" }, { sparse: true });

export default mongoose.model("User", userSchema);
