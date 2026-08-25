import { TRAITS_CONFIG } from "../data/traitsConfig.js";

const RARITY_SCORES = {
    "Common": 10,
    "Rare": 25,
    "Epic": 50,
    "Mythical": 100,
    "Legendary": 250
};

export const calculatePenguinStats = (dna, name = "Unknown Penguin") => {
    if (!dna) return DEFAULT_STATS;

    const [bgKey, bodyKey, jacketKey, glassKey] = dna.split('|');

    const bg = TRAITS_CONFIG.backgrounds[bgKey];
    const body = TRAITS_CONFIG.bodies[bodyKey];
    const jacket = TRAITS_CONFIG.jackets[jacketKey];
    const glass = TRAITS_CONFIG.sunglasses[glassKey];

    const rarities = [bg?.rarity, body?.rarity, jacket?.rarity, glass?.rarity];
    const totalRarityScore = rarities.reduce((sum, r) => sum + (RARITY_SCORES[r] || 0), 0);

    let overallRarity = "Common";
    if (totalRarityScore >= 600) overallRarity = "Legendary";
    else if (totalRarityScore >= 300) overallRarity = "Mythical";
    else if (totalRarityScore >= 150) overallRarity = "Epic";
    else if (totalRarityScore >= 70) overallRarity = "Rare";

    const estimatedValue = calculateValue(rarities);

    return {
        rarity: overallRarity,
        rarityScore: totalRarityScore,
        passiveYield: bg?.passiveYield || 0,
        dfoRate: body?.changeDFO || 0,
        tapValue: 1 + (jacket?.tapBonus || 0),
        critChance: glass?.critChance || 0,
        critMultiplier: glass?.critMultiplier || 1,
        name: name,
        price: estimatedValue
    };
}

const calculateValue = (rarities) => {
    const price = { Common: 200, Rare: 700, Epic: 2500, Mythical: 10000, Legendary: 50000 };
    return rarities.reduce((sum, r) => sum + (price[r] || 0), 0);
};

const DEFAULT_STATS = {
    rarity: "None",
    name: "None Penguin",
    tapValue: 1,
    dfoRate: 0,
    passiveYield: 0,
    critChance: 0,
    critMultiplier: 1,
    price: 0
};

export const getActivePenguinStats = (activePenguin) => {
    if (!activePenguin || !activePenguin.dna) {
        return DEFAULT_STATS;
    }

    return calculatePenguinStats(activePenguin.dna, activePenguin.name);
};