import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        avatar: {
            type: String,
            default: null,
        },
        avatarType: {
            type: String,
            enum: ['emoji', 'penguin'],
            default: 'emoji'
        },
        fuinBalance: {
            type: Number,
            default: 0
        },
        level: {
            type: Number,
            default: 1
        },
        energy: {
            type: Number,
            default: 1000
        },
        dfoBalance: {
            type: Number,
            default: 0
        },
        totalSpent: {
            type: Number,
            default: 0
        },
        totalEarned: {
            type: Number,
            default: 0
        },
        totalSpentDFO: {
            type: Number,
            default: 0
        },
        totalEarnedDFO: {
            type: Number,
            default: 0
        },
        completedQuests: {
            type: [String],
            default: []
        },
        lastDailyClaim: {
            type: Date,
            default: null
        },
        lastActionAt: {
            type: Date,
            default: Date.now
        },
        createdAccount: {
            type: Date,
            default: null
        },
        activePenguin: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Penguin",
            default: null
        },
        inventory: [{type: mongoose.Schema.Types.ObjectId, ref: "Penguin"}],
        pendingTonPayment: {
            memo:      { type: String,  default: null },
            packageId: { type: Number,  default: null },
            dfoAmount: { type: Number,  default: null },
            tonAmount: { type: Number,  default: null },
            createdAt: { type: Date,    default: null },
            status:    { type: String,  enum: ['pending', 'completed', 'expired'], default: null },
            txHash:    { type: String,  default: null },
        },
    }, { timestamps: true }
)

export default mongoose.model("User", UserSchema);