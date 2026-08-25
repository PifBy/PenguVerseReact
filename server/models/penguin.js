import mongoose from "mongoose";

const PenguinSchema = new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    dna: {
        type: String,
        required: true,
    },
    rarity: {
        type: String,
        enum: ["Common", "Rare" , "Epic", "Mythical", "Legendary"],
        default: "Common"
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
    name: {
        type: String,
        default: "Pingu",
        required: true
    },

    //Economy
    yieldPerTap: {
        type: Number,
        default: 1
    },
    passiveYieldPerHour: {
        type: Number,
        default: 0
    },
    //status
    status: {
        type: String,
        enum: ["Idle", "Staking", "OnSale", "Fusion"],
        default: "Idle"
    },
    price: {
        type: Number,
        default: 0
    },
    previousOwners: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: []
    }],
    lastActionAt: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true })

export default mongoose.model("Penguin", PenguinSchema);