import User from "../models/user.js";
import {validateClickIncome} from "../services/gameValidation.js";

export const updateScore = async function (req, res) {
    try {
        const { clicks } = req.body;
        const user = await User.findById(req.userId).populate('activePenguin')

        if (!user) {
            return res.json({
                message: "User not found!"
            })
        }

        const validation = validateClickIncome(user, clicks);

        if (!validation.isValid) {
            console.warn(`[ANTI-CHEAT] User ${user.username} blocked. Sent: ${clicks}, Max: ${validation.maxAllowed}`);
            return res.status(403).json({
                message: "Security check failed. Please refresh the page.",
                reason: "Suspicious activity detected"
            });
        }

        user.fuinBalance += clicks;
        user.lastActionAt = new Date();
        await user.save()

        res.json({
            clicks: user.fuinBalance,
        });
    } catch (error) {
        return res.json({
            message: "Error updating balance! Try again later!"
        })
    }
}