import React from 'react';
import {motion} from "framer-motion";
import {useLocation} from "react-router-dom";

import mainBg from "../assets/background-game.jpg"
import authBg from "../assets/old2background.jpg"

export const Layout = ({children}) => {
    const location = useLocation();
    const inGame = location.pathname === "/game";
    return (
        <div className="min-h-screen w-full relative overflow-hidden bg-black">
            <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
            >
                <React.Fragment>

                        <div
                            className="absolute -inset-x-0 -top-20 -bottom-20
                            z-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
                            style={{
                                backgroundImage: `url(${inGame ? mainBg : authBg})`,
                            }}
                        />
                        <main className="relative z-20 container
                        mx-auto min-h-screen flex flex-col items-center justify-center p-4">
                            {children}
                        </main>

                </React.Fragment>
            </motion.div>
        </div>
    );
};