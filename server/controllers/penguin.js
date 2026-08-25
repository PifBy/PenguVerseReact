import Penguin from '../models/penguin.js';
import User from '../models/user.js';

// export const fixInventory = async (req, res) => {
//     try {
//         const userId = req.userId;
//
//         const user = await User.findById(userId);
//         const lostPenguins = await Penguin.find({
//             ownerId: userId,
//             _id: { $nin: user.inventory }
//         });
//
//         if (lostPenguins.length === 0) {
//             return res.json({ message: "Inventory is already synced! No lost penguins found." });
//         }
//
//         const lostIds = lostPenguins.map(p => p._id);
//
//         const updatedUser = await User.findByIdAndUpdate(
//             userId,
//             { $push: { inventory: { $each: lostIds } } },
//             { returnDocument: 'after' }
//         );
//
//         res.json({
//             message: `Successfully restored ${lostIds.length} penguins!`,
//             totalInInventory: updatedUser.inventory.length
//         });
//     } catch (error) {
//         res.status(500).json({ message: "Error fixing inventory" });
//     }
// };

export const getInventory = async (req, res) => {
    try {
        const penguins = await Penguin.find({ ownerId: req.userId }).sort({ createdAt: -1 });
        res.json(penguins || []);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error getting penguins" });
    }
};

export const setActivePenguin = async (req, res) => {
    try {
        const { penguinId } = req.body;
        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (penguinId) {
            const penguin = await Penguin.findById(penguinId)
            if (!penguin) return res.status(404).json({ message: "Penguin not found" });

            if (penguin.status === 'onsale') {
                return res.status(400).json({ message: "Cannot use penguin while it's on sale" });
            }
        }

        if (user.activePenguin && user.activePenguin.toString() === penguinId) {
            user.activePenguin = null;
        } else {
            user.activePenguin = penguinId;
        }

        await user.save();

        const updatedUser = await User.findById(req.userId).populate('activePenguin');

        res.json({
            message: user.activePenguin ? "Hero active" : "Hero returned to inventory",
            user: updatedUser
        });
    } catch (error) {
        res.status(500).json({ message: "Error choosing penguin" });
    }
};