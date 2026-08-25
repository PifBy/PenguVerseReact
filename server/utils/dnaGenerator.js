const RARITY_CHANCES = {
    Common: 70,
    Rare: 18,
    Epic: 8,
    Mythical: 3.5,
    Legendary: 0.5
};

const EPIC_BOX_CHANCES = {
    Epic: 80,
    Mythical: 15,
    Legendary: 5
};

const PENGUIN_TITLES = {
    Common: {
        prefixes: ["Basic", "Simple", "Plain", "Casual", "Regular"],
        names: ["Pingu", "Flippy", "Waddler", "Junior", "Citizen"]
    },
    Rare: {
        prefixes: ["Neon", "Cyber", "Sharp", "Swift", "Frosty"],
        names: ["Glider", "Ace", "Scout", "Runner", "Bolt"]
    },
    Epic: {
        prefixes: ["Mighty", "Elite", "Chrome", "Shadow", "Alpha"],
        names: ["Sentinel", "Commander", "Ghost", "Blaze", "Warrior"]
    },
    Mythical: {
        prefixes: ["Ancient", "Space", "Cosmic", "Eternal", "Astral"],
        names: ["Zen", "Oracle", "Nova", "Guardian", "Warlock"]
    },
    Legendary: {
        prefixes: ["Godlike", "Imperial", "Omega", "Ultimate", "Divine"],
        names: ["Emperor", "Overlord", "Titan", "Monarch", "Deity"]
    }
};

export const generateRandomDNA = (config, forcedRarity = null, minRarity = "Common") => {
    const activeChances = minRarity === "Epic" ? EPIC_BOX_CHANCES : RARITY_CHANCES;

    const getRandomTrait = (category) => {
        const roll = Math.random() * 100;
        let cumulative = 0;
        let rolledRarity = "Common";

        for (const [rarity, chance] of Object.entries(activeChances)) {
            cumulative += chance;
            if (roll <= cumulative) {
                rolledRarity = rarity;
                break;
            }
        }

        const availableItems = Object.keys(config[category]).filter(
            key => config[category][key].rarity === rolledRarity
        );

        if (availableItems.length === 0) {
            return Object.keys(config[category]).find(key => config[category][key].rarity === "Common");
        }

        return availableItems[Math.floor(Math.random() * availableItems.length)];
    };

    return [
        getRandomTrait('backgrounds'),
        getRandomTrait('bodies'),
        getRandomTrait('jackets'),
        getRandomTrait('sunglasses')
    ].join('|');
};

export const generateFullPenguin = (config) => {
    const roll = Math.random() * 100;
    let cumulative = 0;
    let selectedRarity = 'Common';

    for (const [rarity, chance] of Object.entries(RARITY_CHANCES)) {
        cumulative += chance;
        if (roll <= cumulative) {
            selectedRarity = rarity;
            break;
        }
    }

    const pool = PENGUIN_TITLES[selectedRarity];
    const prefix = pool.prefixes[Math.floor(Math.random() * pool.prefixes.length)];
    const name = pool.names[Math.floor(Math.random() * pool.names.length)];
    const tag = Math.floor(1000 + Math.random() * 9000);
    const fullName = `${prefix} ${name} #${tag}`;

    const dna = generateRandomDNA(config, null, "Common");

    return {
        name: fullName,
        dna: dna,
        rarity: selectedRarity
    };
}

export const generateEpicBoxPenguin = (config) => {
    const roll = Math.random() * 100;
    let cumulative = 0;
    let selectedRarity = 'Epic';

    for (const [rarity, chance] of Object.entries(EPIC_BOX_CHANCES)) {
        cumulative += chance;
        if (roll <= cumulative) {
            selectedRarity = rarity;
            break;
        }
    }

    const pool = PENGUIN_TITLES[selectedRarity];
    const prefix = pool.prefixes[Math.floor(Math.random() * pool.prefixes.length)];
    const name = pool.names[Math.floor(Math.random() * pool.names.length)];
    const tag = Math.floor(1000 + Math.random() * 9000);
    const fullName = `${prefix} ${name} #${tag}`;

    const dna = generateRandomDNA(config, null, "Epic");

    return {
        name: fullName,
        dna: dna,
        rarity: selectedRarity
    }
}