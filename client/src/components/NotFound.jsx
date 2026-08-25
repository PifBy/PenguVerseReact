import React, {useEffect, useState} from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export const NotFound = () => {
    const [clicks, setClicks] = useState([]);

    const handle404Click = (e) => {
        const newClick = {
            id: Date.now(),
            x: e.pageX,
            y: e.pageY,
        };

        setClicks((prev) => [...prev, newClick]);

        setTimeout(() => {
            setClicks((prev) => prev.filter((c) => c.id !== newClick.id));
        }, 800);
    };

    return (
        <div className="h-screen w-full flex flex-col items-center justify-center overflow-hidden relative">

            <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 flex flex-col items-center"
            >
                <div
                    className="relative w-[300px] h-[400px] md:w-[450px] md:h-[550px]
                     bg-gradient-to-br from-white via-blue-500 to-blue-300 shadow-2xl"
                    style={{ clipPath: 'polygon(50% 0%, 100% 30%, 85% 85%, 50% 100%, 15% 85%, 0% 30%)' }}
                >
                    <div className="absolute inset-0 flex flex-col items-center justify-center select-none p-6 text-center">
                        <motion.h1
                            onPointerDown={handle404Click}
                            whileTap={{ scale: 0.9 }}
                            className="text-8xl md:text-9xl font-black text-purple-600 cursor-pointer active:text-purple-700"
                        >
                            404
                        </motion.h1>

                        <h2 className="text-xl font-bold text-white uppercase mt-2">Page Not Found</h2>

                        <Link to="/" className="mt-10">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-8 py-3 bg-purple-500 text-white font-bold rounded-full shadow-lg"
                            >
                                Return the game
                            </motion.button>
                        </Link>
                    </div>
                </div>
            </motion.div>

            <div className="fixed inset-0 pointer-events-none z-[999]">
                <AnimatePresence>
                    {clicks.map((click) => (
                        <motion.span
                            key={click.id}
                            initial={{ opacity: 1, x: click.x - 20, y: click.y - 20 }}
                            animate={{ opacity: 0, y: click.y - 200 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8, ease: "easeOutQuad" }}
                            className="absolute text-4xl font-black text-yellow-400 drop-shadow-md"
                        >
                            +1
                        </motion.span>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};