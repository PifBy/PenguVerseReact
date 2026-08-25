import React, {useState} from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {Link} from 'react-router-dom';
import {logout, checkIsAuth, getMe} from '../redux/features/auth/authSlice';
import {resetGame, syncClicks} from "../redux/features/game/gameSlice";
import {AnimatedNumber} from "./AnimatedNumber";
import {AnimatePresence, motion} from "framer-motion";
import DFOShopModal from "./DFOShopModal";
import {getNextRank, getRank} from "../pages/ProfilePage";
import PenguinAssembler from "./PenguinAssembler";

export const BalanceHeader = () => {
    const dispatch = useDispatch();
    const isAuth = useSelector(checkIsAuth);
    const { clicks, unpushedClicks = 0 } = useSelector((state) => state.game);
    const user = useSelector((state) => state.auth.user);
    const dfoBalance = useSelector((state) => state.auth.user?.dfoBalance ?? 0);

    const [showDFOShop, setShowDFOShop] = useState(false);

    const currentRank = getRank(clicks);
    const nextRank = getNextRank(clicks);
    const progress = nextRank
        ? ((clicks - currentRank.min) / (nextRank.min - currentRank.min)) * 100
        : 100;

    const handleLogout = async () => {
        if (unpushedClicks > 0) {
            await dispatch(syncClicks(unpushedClicks));
        }
        dispatch(logout());
        dispatch(resetGame());
    };

    if (!isAuth) return null;

    return (
        <>
            <header className="fixed top-0 left-0 w-full z-40 px-6 py-4
            bg-black/50 backdrop-blur-sm border-b border-black/10">
                <div className="max-w-7xl mx-auto flex items-center justify-between">

                    <Link to="/profile" className="flex items-center gap-3 group hover:scale-105 transition-transform duration-300">
                        <div className="relative">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 flex items-center justify-center relative group overflow-hidden">
                                {user?.avatarType === 'penguin' ? (
                                    <div className="scale-[0.8] origin-center absolute inset-0 flex items-center justify-center">
                                        <PenguinAssembler dna={user?.inventory?.find(p => p._id === user.avatar)?.dna || ''} />
                                    </div>
                                ) : user?.avatar ? (
                                    <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{user.avatar}</span>
                                ) : (
                                    <span className="text-2xl text-white group-hover:scale-110 transition-transform duration-300">{user?.username.substring(0,1)}</span>
                                )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 bg-cyan-500 text-white font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
                                {currentRank.icon}
                            </div>
                        </div>
                        <div className="hidden md:flex flex-col text-center">
                            <span className="text-white font-black text-lg italic tracking-tight">{user?.username}</span>
                            <div className="w-24 h-1 bg-white/10 rounded-full mt-1 overflow-hidden">
                                <motion.div className="h-full bg-cyan-400" animate={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    </Link>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                            <span className="text-cyan-400 text-xs hidden sm:block">💎</span>
                            <AnimatedNumber value={clicks} />
                            <span className="text-cyan-400/60 text-[10px] font-black uppercase tracking-wider">$FUIN</span>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setShowDFOShop(true)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl
                                    bg-purple-500/10 border border-purple-500/20
                                    hover:bg-purple-500/20 hover:border-purple-500/40
                                    transition-all group"
                        >
                            <span className="text-purple-400 text-xs hidden sm:block">🟣</span>
                            <span className="text-white font-black text-sm tabular-nums">
                                    {Number(dfoBalance).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                </span>
                            <span className="text-purple-400/60 text-[10px] font-black uppercase tracking-wider">$DFO</span>

                            <span className="w-4 h-4 rounded-full bg-purple-500/30 group-hover:bg-purple-500/60
                                    flex items-center justify-center text-purple-300 text-[10px] font-black transition-all">
                                    +
                                </span>
                        </motion.button>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors group"
                    >
                        <span className="text-base font-bold uppercase tracking-widest hidden sm:block">Exit</span>
                        <div className="p-2 rounded-full group-hover:bg-red-500/10">
                            <i className="fas fa-sign-out-alt"></i>
                        </div>
                    </button>

                </div>
            </header>

            <AnimatePresence>
                {showDFOShop && (
                    <DFOShopModal
                        onClose={() => setShowDFOShop(false)}
                        onSuccess={() => {
                            dispatch(getMe());
                            setShowDFOShop(false);
                        }}
                    />
                )}
            </AnimatePresence>

        </>
    );
};