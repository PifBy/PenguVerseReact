import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const OfflineModal = ({ earned, timeText, onClose }) => {
    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: 20 }}
                    className="relative bg-cyan-950 border-2 border-cyan-400/50 p-8 rounded-[3rem] text-center max-w-sm w-full shadow-[0_0_80px_rgba(34,211,238,0.2)]"
                >
                    <div className="absolute -inset-4 bg-cyan-400/10 blur-3xl -z-10 rounded-full"></div>

                    <h2 className="text-3xl font-black text-white uppercase mb-2 tracking-tighter">
                        Welcome Back!
                    </h2>

                    <p className="text-cyan-400/80 text-xs uppercase font-bold mb-6 tracking-widest">
                        Your penguins worked hard
                    </p>

                    <div className="bg-black/40 border border-white/5 rounded-3xl p-6 mb-8">
                        <div className="flex justify-between items-center mb-4 px-2">
                            <span className="text-white/40 text-[10px] uppercase font-bold">Time Offline</span>
                            <span className="text-white font-mono text-sm">{timeText}</span>
                        </div>

                        <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-4"></div>

                        <p className="text-5xl font-black text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]">
                            +{earned}
                        </p>
                        <p className="text-yellow-400/50 text-[10px] font-bold uppercase mt-2">$FUIN COLLECTED</p>
                    </div>

                    <p className="text-[9px] text-white/30 uppercase mb-6 leading-relaxed">
                        Note: Passive income is capped at 30 minutes <br/> per offline session.
                    </p>

                    <button
                        onClick={onClose}
                        className="w-full py-5 bg-cyan-400 text-cyan-950 font-black rounded-2xl
                        hover:bg-white hover:scale-[1.02] active:scale-95 transition-all shadow-[0_20px_40px_rgba(34,211,238,0.3)]"
                    >
                        COLLECT PROFITS
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};