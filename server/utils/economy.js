import {calculatePenguinStats} from "./penguinMath.js";

export const applyPassiveIncome = async (user) => {
    if (!user.activePenguin || !user.activePenguin.dna) {
        return { user, report: null };
    }

    const now = Date.now();
    const lastAction = user.lastActionAt ? new Date(user.lastActionAt).getTime() : now;
    const diffInSeconds = Math.floor((now - lastAction) / 1000);

    if (diffInSeconds < 60) {
        return {user, report: null}
    }

    const stats = calculatePenguinStats(user.activePenguin.dna);
    const yeildPerSecond = user.activePenguin.passiveYieldPerHour || stats.passiveYield || 0;

    const MAX_OFFLINE_SECOND = 1800
    const effectiveSeconds = Math.min(diffInSeconds, MAX_OFFLINE_SECOND);

    const earned = Math.floor((yeildPerSecond / 3) * effectiveSeconds);

    user.lastActionAt = now;

    if (earned > 20) {
        user.fuinBalance += earned;
        user.lastActionAt = new Date(now)
    }

    return {
        user,
        report: earned > 20 ? {
            earned,
            totalSecondsOffline: diffInSeconds
        } : null,
    }
};