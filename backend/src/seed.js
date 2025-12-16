import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import User from "./models/User.model.js";
import Design from "./models/Design.model.js";

dotenv.config();

try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding");

    // 🔴 Clear existing data
    await User.deleteMany();
    await Design.deleteMany();

    // 🔐 Password
    const password = await bcrypt.hash("123456", 10);

    // 👨‍🎨 Designers
    const designers = await User.insertMany([
        {
            name: "Royal Couture",
            email: "royal@designer.com",
            password,
            role: "DESIGNER",
            verifiedDesigner: true,
            rating: 4.8,
        },
        {
            name: "Ethnic Elegance",
            email: "ethnic@designer.com",
            password,
            role: "DESIGNER",
            verifiedDesigner: true,
            rating: 4.6,
        },
    ]);

    // 👤 Users
    await User.insertMany([
        {
            name: "Akhil",
            email: "akhil@user.com",
            password,
            role: "USER",
        },
        {
            name: "Bride User",
            email: "bride@user.com",
            password,
            role: "USER",
        },
    ]);

    // 👗 Designs
    await Design.insertMany([
        {
            title: "Luxury Bridal Lehenga",
            price: 120000,
            images: [
                "https://images.unsplash.com/photo-1520962917967-54d4c71a2c41",
            ],
            isPremium: true,
            designerId: designers[0]._id,
        },
        {
            title: "Ivory Wedding Saree",
            price: 90000,
            images: [
                "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb",
            ],
            isPremium: false,
            designerId: designers[1]._id,
        },
    ]);

    console.log("✅ Dummy data seeded successfully");
    process.exit();
} catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
}
