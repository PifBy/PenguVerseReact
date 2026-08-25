import mongoose from "mongoose";

const MarketplaceSchema = new mongoose.Schema({
    penguinId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Penguin',
        required: true
    },
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    buyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    sellerName: {
        type: String,
        required: true
    },
    buyerName: {
        type: String,
        default: null
    },
    penguinName: {
        type: String,
        required: true
    },
    priceFuin: {
        type: Number,
        default: 0,
        min: 0
    },
    priceDFO: {
        type: Number,
        default: 0,
        min: 0
    },


    rarity: {
        type: String,
        enum: ["Common", "Rare", "Epic", "Mythical", "Legendary"],
    },
    critChance: {
        type: Number,
        default: 0
    },
    critMultiplier: {
        type: Number,
        default: 1
    },
    dfoRate: {
        type: Number,
        default: 0
    },
    yieldPerTap: {
        type: Number,
        default: 1
    },
    passiveYieldPerHour: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['active', 'sold', 'canceled'],
        default: 'active'
    },
    soldAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true })

MarketplaceSchema.index({ status: 1 })
MarketplaceSchema.index({ rarity: 1 })
MarketplaceSchema.index({ priceFuin: 1 })
MarketplaceSchema.index({ priceDFO: 1 })
MarketplaceSchema.index({ sellerId: 1 })

export default mongoose.model("Marketplace", MarketplaceSchema);