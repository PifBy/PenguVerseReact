import React from 'react';
import { motion } from 'framer-motion';

export const Loader = () => {
    return (
        <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-black">
            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 180, 360]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-t-purple-500 border-r-transparent border-b-fuchsia-500 border-l-transparent rounded-full shadow-[0_0_20px_rgba(168,85,247,0.5)]"
            />
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                className="mt-4 text-purple-400 font-black uppercase tracking-widest text-sm"
            >
                Loading Pengu...
            </motion.p>
        </div>
    );
};