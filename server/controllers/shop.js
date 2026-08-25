import User from "../models/user.js";
import Penguin from "../models/penguin.js";
import { generateFullPenguin, generateEpicBoxPenguin } from "../utils/dnaGenerator.js";
import { calculatePenguinStats } from '../utils/penguinMath.js';
import { TRAITS_CONFIG } from '../data/traitsConfig.js';

export const buyPenguin = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
        const BOX_PRICE = 30000

        if (!user || user.fuinBalance < BOX_PRICE) {
            return res.json({
                message: "You dont have enough FUIN to buy!",
            })
        }

        const { name, dna} = generateFullPenguin(TRAITS_CONFIG, calculatePenguinStats);

        const stats = calculatePenguinStats(dna, name);

        const newPenguin = new Penguin({
            ownerId: user._id,
            name: name,
            dna: dna,
            rarity: stats.rarity,
            yieldPerTap: stats.tapValue,
            passiveYieldPerHour: stats.passiveYield,
            critChance: stats.critChance,
            critMultiplier: stats.critMultiplier,
            dfoRate: stats.dfoRate,
            price: stats.price,
        });

        const savedPenguin = await newPenguin.save();

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            {
                $inc: { fuinBalance: -BOX_PRICE },
                $push: { inventory: savedPenguin._id }
            },
            { new: true }
        );

        res.json({
            penguin: savedPenguin,
            newBalance: updatedUser.fuinBalance,
            message: "Success!"
        });
    } catch (e) {
        res.json({
            message: "Error buying Penguin!"
        })
    }
}

export const buyEpicBox = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
        const EPIC_PRICE = 150000

        if (!user || user?.fuinBalance < EPIC_PRICE) {
            return res.json({
                message: "You dont have enough FUIN to buy!",
            })
        }

        const { name, dna} = generateEpicBoxPenguin(TRAITS_CONFIG, calculatePenguinStats);
        const stats = calculatePenguinStats(dna, name);

        const newPenguin = new Penguin({
            ownerId: user._id,
            name: name,
            dna: dna,
            rarity: stats.rarity,
            yieldPerTap: stats.tapValue,
            passiveYieldPerHour: stats.passiveYield,
            critChance: stats.critChance,
            critMultiplier: stats.critMultiplier,
            dfoRate: stats.dfoRate,
            price: stats.price,
        });

        const savedPenguin = await newPenguin.save();

        const updatedUser = await User.findByIdAndUpdate(
            req.userId,
            {
                $inc: { fuinBalance: -EPIC_PRICE },
                $push: { inventory: savedPenguin._id }
            },
            { new: true }
        );

        res.json({
            penguin: savedPenguin,
            newBalance: updatedUser.fuinBalance,
            message: "Success!"
        });
    } catch (e) {
        res.json({
            message: "Error purchasing Epic Box!",
        })
    }
}