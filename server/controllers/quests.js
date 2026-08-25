import User from '../models/user.js';

export const completeQuest = async (req, res) => {
    try {
        const { questId, reward } = req.body;
        const user = await User.findById(req.userId);

        if (!user) return res.status(404).json({ message: 'User not found' });

        if (questId === 'daily') {
            const now = new Date();
            const lastClaim = user.lastDailyClaim;

            if (lastClaim) {
                const msPassed = now.getTime() - new Date(lastClaim).getTime();
                const hoursPassed = msPassed / (1000 * 60 * 60);

                if (hoursPassed < 24) {
                    const timeLeftMs = (24 * 60 * 60 * 1000) - msPassed;
                    const hoursLeft = Math.floor(timeLeftMs / (1000 * 60 * 60));
                    const minutesLeft = Math.floor((timeLeftMs % (1000 * 60 * 60)) / (1000 * 60));

                    return res.status(400).json({
                        message: `Wait another ${hoursLeft}h ${minutesLeft}m to claim your reward!`
                    });
                }
            }

            user.lastDailyClaim = now;
        } else {
            if (user.completedQuests.includes(questId)) {
                return res.status(400).json({ message: 'Quest already completed' });
            }
            user.completedQuests.push(questId);
        }

        user.fuinBalance += reward;
        await user.save();

        res.json({
            message: 'Quest completed!',
            fuinBalance: user.fuinBalance,
            completedQuests: user.completedQuests,
            lastDailyClaim: user.lastDailyClaim
        });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};