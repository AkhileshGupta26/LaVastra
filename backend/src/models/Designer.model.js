const mongoose = require('mongoose');

const designerSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    brandName: {
        type: String,
        required: true,
        trim: true
    },
    bio: {
        type: String,
        trim: true
    },
    portfolio: [{
        type: String // URLs to images
    }],
    specialties: [{
        type: String
    }],
    rating: {
        type: Number,
        default: 0
    },
    numReviews: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

const Designer = mongoose.model('Designer', designerSchema);
module.exports = Designer;
