import React from 'react';
import { motion, AnimatePresence } from "framer-motion";
import PenguinAssembler from "./PenguinAssembler";
import { calculatePenguinStats } from "../utils/penguinMath";
import {useNavigate} from "react-router-dom";

export const ActiveHero = ({ user }) => {
    const navigate = useNavigate();
    const activeName = user?.activePenguin?.name;
    const activeDna = user?.activePenguin?.dna;

    const stats = (activeDna && typeof activeDna === 'string')
        ? calculatePenguinStats(activeDna, activeName)
        : {
            rarity: 'None',
            tapValue: 1,
            passiveYield: 0,
            critChance: 0,
            critMultiplier: 1,
            dfoRate: 0,
            name: "None"
        };

    const heroStats = [
        { label: 'Tap Power', value: `+(${stats.tapValue - 1} + 1)`, color: 'text-cyan-400' },
        { label: 'Passive', value: `${stats.passiveYield}/s`, color: 'text-green-400' },
        { label: 'Crit Chance', value: `${(stats.critChance * 100)}% + х${stats.critMultiplier}`, color: 'text-yellow-400' },
        { label: "DFO Rate", value: stats.dfoRate, color: 'text-purple-500/80' }
    ];

    return (
        <div className="lg:fixed lg:right-12 lg:top-1/2 lg:-translate-y-1/2 flex flex-col items-center z-30 select-none w-full max-w-[240px] mx-auto lg:mx-0">
            <AnimatePresence mode="wait">
                {!activeDna ? (
                    <motion.div
                        key="empty"
                        onClick={() => navigate("/penguin")}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="w-40 h-40 rounded-[2.5rem] border-2 border-dashed border-white/10 select-none
                                   bg-black/20 backdrop-blur-md flex flex-col items-center justify-center hover:cursor-pointer
                                   text-white/30 text-[10px] font-black uppercase tracking-widest text-center p-6"
                    >
                        <div className="text-3xl mb-2 opacity-20">🐧</div>
                        Select your Pingu <br/> in Inventory
                    </motion.div>
                ) : (
                    <motion.div
                        key={activeDna}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 50 }}
                        className="relative flex flex-col items-center w-full gap-4"
                    >
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="hidden lg:block origin-center drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                        >
                            <div className="scale-[0.5] transform-gpu">
                                <PenguinAssembler dna={activeDna} />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="lg:mt-[-190px] bg-black/70 backdrop-blur-xl border border-white/10 p-4 rounded-[2rem] shadow-2xl w-full max-w-[220px]"
                        >
                            <div className="text-center mb-3 border-b border-white/5 pb-3">
                                <p className={`text-[10px] font-black uppercase tracking-[0.3em] mb-1 ${
                                    stats.rarity === 'Legendary' ? 'text-yellow-400' : 'text-purple-400'
                                }`}>
                                    {stats.rarity || "Hero"}
                                </p>
                                <h3 className="text-white font-black uppercase italic text-lg lg:text-xl tracking-tighter leading-tight truncate">
                                    {activeName || "Penguin"}
                                </h3>
                            </div>

                            <div className="flex flex-col gap-2">
                                {heroStats.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center text-[11px] lg:text-[12px] font-black group">
                                    <span className="text-gray-500 uppercase tracking-tighter group-hover:text-gray-400 transition-colors">
                                        {item.label}
                                    </span>
                                        <span className={`${item.color} drop-shadow-[0_0_8px_currentColor]`}>
                                        {item.value}
                                    </span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};