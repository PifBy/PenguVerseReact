import {calculatePenguinStats} from "../utils/penguinMath.js";

export const validateClickIncome = (user, sentClicks) => {
    const now = Date.now();
    const lastAction = new Date(user.lastActionAt || now).getTime();
    const secondsPassed = Math.max((now - lastAction) / 1000, 1);

    const hasPenguin = user?.activePenguin && user?.activePenguin?.dna;

    const stats = hasPenguin
        ? calculatePenguinStats(user.activePenguin.dna)
        : { tapValue: 1, passiveYield: 0, critMultiplier: 1 };

    const tapPower = stats?.tapValue || 1;
    const passivePerSec = user.activePenguin?.passiveYieldPerHour || stats?.passiveYield || 0;
    const critMult = stats?.critMultiplier || 1;

    const maxClicksPerSec = 15;

    const maxPossibleTaps = maxClicksPerSec * secondsPassed * tapPower * critMult;
    const maxPossiblePassive = passivePerSec * secondsPassed;

    const totalMaxAllowed = (maxPossibleTaps + maxPossiblePassive) * 1.5;

    return {
        isValid: sentClicks <= totalMaxAllowed,
        maxAllowed: totalMaxAllowed,
        actualSent: sentClicks,
        secondsPassed
    };
};