import React from 'react';
import { motion } from 'framer-motion';
import PenguinAssembler from './PenguinAssembler';
import { calculatePenguinStats } from '../utils/penguinMath';

const RARITY_COLORS = {
    Common: 'text-gray-400',
    Rare: 'text-cyan-400',
    Epic: 'text-purple-400',
    Mythical: 'text-pink-500',
    Legendary: 'text-yellow-400'
};

const RARITY_GLOWS = {
    Common: 'bg-white/5',
    Rare: 'bg-cyan-500/20',
    Epic: 'bg-purple-500/20',
    Mythical: 'bg-pink-500/20',
    Legendary: 'bg-yellow-500/30'
};

export const UnboxingModal = ({ penguin, onClose }) => {
    const stats = calculatePenguinStats(penguin.dna, penguin.name);
    const rarityColor = RARITY_COLORS[stats.rarity] || 'text-white';
    const glowColor = RARITY_GLOWS[stats.rarity] || 'bg-cyan-400/10';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] flex items-center
             justify-center bg-black/95 backdrop-blur-3xl p-4 overflow-y-auto"
        >
            <motion.div
                initial={{ scale: 0.7, y: 50, rotate: -5 }}
                animate={{ scale: 1, y: 0, rotate: 0 }}
                transition={{ type: "spring", damping: 15 }}
                className="relative max-w-lg w-full flex flex-col items-center"
            >
                <div className={`absolute inset-0 ${glowColor} blur-[120px] rounded-full pointer-events-none animate-pulse`} />

                <h2 className="text-3xl md:text-4xl font-black text-white italic mb-1 uppercase text-center tracking-tighter leading-none">
                    {penguin.name}
                </h2>

                <p className={`text-[12px] font-black uppercase tracking-[0.4em] mb-6 ${rarityColor}`}>
                    {stats.rarity} Hero Unlocked
                </p>

                <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative z-10 w-full h-[280px] md:h-[320px] flex items-center justify-center"
                >
                    <div className="scale-[0.4] md:scale-[0.5] transform-gpu drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                        <PenguinAssembler dna={penguin.dna} />
                    </div>
                </motion.div>

                <div className="mt-4 text-center z-10 w-full px-6">
                    <div className="flex justify-center gap-2 mb-6">
                        <div className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-xl backdrop-blur-md">
                            <span className="text-[12px] text-white/50 uppercase tracking-[0.2em] font-black mr-2">Grade:</span>
                            <span className={`font-black uppercase text-xs tracking-widest ${rarityColor}`}>
                                {stats.rarity}
                            </span>
                        </div>
                        <div className="px-4 py-1.5 bg-green-500/10 border border-green-500/20 rounded-xl backdrop-blur-md">
                            <span className="text-[12px] text-white/50 uppercase tracking-[0.2em] font-black mr-2">Price:</span>
                            <span className="text-green-400 font-black text-xs">
                                {stats.price.toLocaleString()} $FUIN
                            </span>
                        </div>
                    </div>


                    <div className="grid grid-cols-2 gap-3 mb-8">
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                            <p className="text-[9px] text-gray-500 uppercase font-bold mb-1">Tap Power</p>
                            <p className="text-white font-black text-xl">+{stats.tapValue}</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                            <p className="text-[9px] text-gray-500 uppercase font-bold mb-1">Passive Yield</p>
                            <p className="text-white font-black text-xl">{stats.passiveYield}/s</p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className={`w-full py-5 bg-white text-black font-black rounded-[2rem] transition-all 
                        hover:scale-[1.02] active:scale-95 shadow-[0_10px_30px_rgba(255,255,255,0.2)] 
                        uppercase tracking-widest text-sm`}
                    >
                        Collect & Close
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};