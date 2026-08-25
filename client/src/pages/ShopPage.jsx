import React, {useEffect, useState} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {resetGame, setBalance, syncClicks} from '../redux/features/game/gameSlice';
import axios from '../utils/axios';
import { toast } from 'react-toastify';
import { UnboxingModal } from '../components/UnboxingModal';
import { BalanceHeader } from "../components/BalanceHeader";
import {getMe, updateUserInventory} from "../redux/features/auth/authSlice";
import DFOShopModal from "../components/DFOShopModal";
import {Helmet} from "react-helmet-async";

const DFO_PACKAGES = [
    { id: 1, dfo: 1,   price: 0.02,  tonPrice: 0.01,  bonus: null,   tag: null },
    { id: 2, dfo: 5,   price: 0.07,  tonPrice: 0.05, bonus: null,  tag: null },
    { id: 3, dfo: 15,  price: 0.21, tonPrice: 0.15,  bonus: null, tag: '🔥 POPULAR' },
    { id: 4, dfo: 50,  price: 0.67, tonPrice: 0.50,  bonus: null, tag: '💎 BEST VALUE' },
    { id: 5, dfo: 100, price: 1.33, tonPrice: 1,  bonus: null, tag: '👑 WHALE' },
];

export const ShopPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { clicks: balance, unpushedClicks } = useSelector((state) => state.game);
    const [openingBoxId, setOpeningBoxId] = useState(null);
    const [droppedPenguin, setDroppedPenguin] = useState(null);
    const [showDFOShop, setShowDFOShop] = useState(false);
    const [selectedDFOPkg, setSelectedDFOPkg] = useState(null);

    const BOX_PRICE = 30000;
    const isEnoughMoney = balance >= BOX_PRICE;
    const missingAmount = BOX_PRICE - balance;

    const EPIC_PRICE = 150000;
    const isEnoughForEpic = balance >= EPIC_PRICE;
    const missingAmountEpic = EPIC_PRICE - balance;

    useEffect(() => {
        if (unpushedClicks > 0) {
            dispatch(syncClicks(unpushedClicks));
            dispatch(resetGame());
        }
    }, [dispatch, unpushedClicks])

    const handleBuyBox = async () => {
        try {
            setOpeningBoxId('starter');
            const { data } = await axios.post('/shop/buy-box');

            setTimeout(() => {
                setDroppedPenguin(data.penguin);
                dispatch(setBalance(data.newBalance));
                setOpeningBoxId(null);
            }, 2000);

        } catch (error) {
            setOpeningBoxId(null);
            toast.error(error.response?.data?.message || "Purchase failed");
        }
    };

    const handleBuyEpicBox = async () => {
        try {
            setOpeningBoxId('epic')
            const { data } = await axios.post('/shop/buy-epic-box');

            setTimeout(() => {
                setDroppedPenguin(data.penguin);
                dispatch(setBalance(data.newBalance));
                if (data.penguin) {
                    dispatch(updateUserInventory(data.penguin._id));
                }
                setOpeningBoxId(null)
            }, 2000);
        } catch (error) {
            setOpeningBoxId(null)
            toast.error(error.response?.data?.message || "Purchase failed");
        }
    }

    return (
        <div className="h-screen w-full flex flex-col items-center justify-start p-6 bg-black/60 backdrop-blur-sm relative overflow-x-hidden">
            <Helmet>
                <title>Магазин | PenguVerse</title>
            </Helmet>
            <div>
                <BalanceHeader />
            </div>
            <button
                onClick={() => navigate('/game')}
                className="fixed top-28 left-9 z-50 px-4 py-2 bg-white/10 backdrop-blur-md border
                border-white/10 rounded-full text-white text-[10px] font-black uppercase tracking-widest
                hover:bg-cyan-400 hover:shadow-[0_0_40px_rgba(34,211,238,0.5)] active:scale-110 transition-all duration-300"
            >
                <i className="fas fa-arrow-left"></i> <span className="hidden lg:inline-block">Back to Game</span>
            </button>

            <h1 className="mt-24 text-6xl font-black text-white italic uppercase mb-16 text-center leading-none tracking-tighter">
                Pengu <span className="text-cyan-400">Market</span>
            </h1>

            <div className="flex-grow overflow-y-auto w-full px-6 pb-16 custom-scrollbar">
            <div className="flex flex-col items-center w-full max-w-5xl mx-auto">

            <div className="grid grid-cols-1 md:grid-cols-2 pt-4 gap-10 max-w-5xl w-full">
                <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="relative p-10 rounded-[50px] bg-gradient-to-br from-gray-900 via-black
                    to-gray-900 border border-white/10 flex flex-col items-center group overflow-hidden
                    shadow-2xl select-none"
                >
                    <div className="absolute -top-20 -left-20 w-64 h-64 bg-cyan-500/10 blur-[100px] group-hover:bg-cyan-500/20 transition-all duration-500" />

                    <div className="text-8xl mb-8 filter drop-shadow-[0_0_20px_rgba(34,211,238,0.4)] animate-bounce-slow">
                        🎁
                    </div>

                    <div className="text-center mb-10 ">
                        <h3 className="text-3xl font-black text-white mb-3 uppercase italic tracking-tight">Starter Box</h3>
                        <p className="text-gray-400 text-sm max-w-[220px] leading-relaxed">
                            Unlock 1 random Penguin with
                            <span className="text-white font-bold"> Passive Yield </span>
                            and unique DNA traits.
                        </p>
                    </div>

                    <div className="w-full flex flex-col items-center gap-3">
                        <button
                            onClick={handleBuyBox}
                            disabled={openingBoxId !== null || !isEnoughMoney}
                            className={`w-full py-5 rounded-[25px] font-black text-xl 
                            transition-all uppercase tracking-tighter
                            ${(openingBoxId !== null || !isEnoughMoney)
                                ? 'bg-white/5 text-gray-600 cursor-not-allowed'
                                : 'bg-cyan-500 text-white hover:bg-cyan-400'}
                            `}
                        >
                            {openingBoxId === 'starter' ? "Opening..." : `${BOX_PRICE.toLocaleString()} $FUIN`}
                        </button>

                        {!isEnoughMoney && !openingBoxId && (
                            <p className="text-[10px] text-red-500/60 font-black uppercase tracking-widest animate-pulse">
                                Need {missingAmount.toLocaleString()} $FUIN more
                            </p>
                        )}
                    </div>
                </motion.div>

                <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    className={`relative p-10 rounded-[50px] bg-gradient-to-br from-purple-900 via-black to-purple-900 
                    border border-purple-500/30 flex flex-col items-center group overflow-hidden shadow-2xl transition-all
                    ${!isEnoughForEpic ? 'opacity-80' : 'opacity-100'}`}
                >
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-purple-500/10 blur-[100px]" />
                    <div className="text-8xl mb-8 filter drop-shadow-[0_0_20px_rgba(168,85,247,0.4)] animate-pulse">🚀</div>

                    <div className="text-center mb-10">
                        <h3 className="text-3xl font-black text-white mb-3 uppercase italic">Epic Box</h3>
                        <p className="text-gray-400 text-sm max-w-[220px]">
                            Unlock 1 random Penguin with
                            guaranteed <span className="text-purple-400 font-bold">Epic+</span> status.
                            No Common or Rare drops.
                        </p>
                    </div>

                    <button
                        onClick={handleBuyEpicBox}
                        disabled={openingBoxId !== null || !isEnoughForEpic}
                        className={`w-full py-5 rounded-[25px] font-black text-xl transition-all uppercase
                        ${(openingBoxId !== null || !isEnoughForEpic)
                            ? 'bg-white/5 text-gray-600 cursor-not-allowed'
                            : 'bg-purple-600 text-white hover:bg-fuchsia-500'}
                        `}
                    >
                        {openingBoxId === 'epic' ? "Opening..." : `${EPIC_PRICE.toLocaleString()} $FUIN`}
                    </button>

                    {!isEnoughForEpic && !openingBoxId && (
                        <p className="mt-2 text-[10px] text-purple-400/60 font-black uppercase">
                            Need {missingAmountEpic.toLocaleString()} $FUIN more
                        </p>
                    )}
                </motion.div>
            </div>

            <div className="w-full max-w-5xl mt-20">
                <div className="flex items-center gap-4 mb-8">
                    <div className="flex-1 h-px bg-white/5" />
                    <div className="text-center">
                        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">
                            🟣 <span className="text-purple-400">$DFO</span> Premium
                        </h2>
                        <p className="text-white/30 text-xs font-black uppercase tracking-widest mt-1">
                            Premium currency · Rare · Used in marketplace
                        </p>
                    </div>
                    <div className="flex-1 h-px bg-white/5" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
                    {DFO_PACKAGES.map((pkg, i) => (
                        <motion.button
                            key={pkg.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.06 }}
                            whileHover={{ y: -5, scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => { setSelectedDFOPkg(pkg); setShowDFOShop(true); }}
                            className={`relative flex flex-col items-center p-5 rounded-[28px]
                                bg-gradient-to-br ${pkg.color} border ${pkg.border}
                                overflow-hidden group transition-all`}
                        >
                            <div className={`absolute inset-0 ${pkg.glow} blur-xl opacity-0 group-hover:opacity-100 transition-all duration-500`} />

                            {pkg.tag && (
                                <span className="absolute top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap
                                    text-[9px] font-black uppercase tracking-wider text-purple-300
                                    bg-purple-500/20 border border-purple-500/30 px-2 py-0.5 rounded-full z-10">
                                    {pkg.tag}
                                </span>
                            )}

                            <div className={`text-3xl mb-2 ${pkg.tag ? 'mt-5' : 'mt-0'}`}>🟣</div>

                            <p className="text-white font-black text-xl leading-none">{pkg.dfo}</p>
                            <p className="text-purple-400/60 text-[10px] font-black uppercase mb-2">$DFO</p>

                            {pkg.bonus && (
                                <span className="text-green-400 text-[10px] font-black uppercase mb-2">{pkg.bonus}</span>
                            )}

                            <div className="w-full mt-auto pt-3 border-t border-white/5">
                                <p className="text-white font-black text-center text-sm">${pkg.price}</p>
                            </div>
                        </motion.button>
                    ))}
                </div>

                <p className="text-center text-white/15 text-[10px] font-black uppercase tracking-widest mb-16">
                    🔒 Demo only · No real charges
                </p>
            </div>

            </div>
            </div>

            <AnimatePresence>
                {droppedPenguin && (
                    <UnboxingModal penguin={droppedPenguin} onClose={() => setDroppedPenguin(null)} />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showDFOShop && (
                    <DFOShopModal
                        initialPackage={selectedDFOPkg}
                        onClose={() => { setShowDFOShop(false); setSelectedDFOPkg(null); }}
                        onSuccess={() => {
                            dispatch(getMe());
                            setShowDFOShop(false);
                            setSelectedDFOPkg(null);
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};