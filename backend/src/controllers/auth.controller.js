import User from "../models/User.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
    try {
        const { name, email, password, role, shopName, address, location } = req.body;

        const hash = await bcrypt.hash(password, 10);

        const userData = {
            name, email, password: hash, role,
            shopName, address
        };

        // Only include location if it has valid coordinates
        if (location && location.coordinates && location.coordinates.length === 2) {
            userData.location = {
                type: 'Point',
                coordinates: location.coordinates
            };
        }

        const user = await User.create(userData);
        res.json(user);
    } catch (err) {
        console.error("Register Error:", err);
        res.status(500).json({ error: err.message });
    }
};

export const login = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(404).json("User not found");

        const ok = await bcrypt.compare(req.body.password, user.password);
        if (!ok) return res.status(401).json("Wrong password");

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET
        );

        res.json({ token, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { shopName, shopDescription, shopLogo, shopCover, location, address } = req.body;

        const updateData = { shopName, shopDescription, shopLogo, shopCover, address };

        // Only update location if strictly provided and contains coordinates
        if (location && location.coordinates && location.coordinates.length === 2) {
            updateData.location = {
                type: 'Point',
                coordinates: location.coordinates
            };
        } else if (location === null) {
            // Optional: allow clearing location if passed as null
            updateData.location = undefined;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updateData,
            { new: true }
        );
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
