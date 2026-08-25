import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axios';
import PenguinAssembler from '../components/PenguinAssembler';
import { calculatePenguinStats } from '../utils/penguinMath';
import { toast } from 'react-toastify';
import {getMe, setActivePenguinInState} from '../redux/features/auth/authSlice';
import {Loader} from "../components/Loader";
import {resetGame, syncClicks} from "../redux/features/game/gameSlice";
import {motion} from "framer-motion";
import {Helmet} from "react-helmet-async";

export const InventoryPage = () => {
    const [penguins, setPenguins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('rarity');
    const [filterRarity, setFilterRarity] = useState('all');

    const { user } = useSelector(state => state.auth);
    const { unpushedClicks } = useSelector((state) => state.game);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const fetchInventory = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get('/penguin/my');
            setPenguins(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const logOut = () => {
        navigate('/game')
        dispatch(getMe());
    }

    useEffect(() => {
        fetchInventory();
        if (unpushedClicks > 0) {
            dispatch(syncClicks(unpushedClicks));
            dispatch(resetGame());
        }
    }, []);

    const handleSetActive = async (penguinId) => {
        try {
            const responce = await axios.post('/penguin/set-active', { penguinId })
            const newActivePenguin = responce.data.user.activePenguin;
            dispatch(setActivePenguinInState(newActivePenguin));
            toast.success(newActivePenguin ? "Hero Deployed!" : "Hero Put Back!");
        } catch (e) {
            toast.error("Failed to set active penguin");
        }
    };

    const sortedPenguins = penguins
        .map(p => ({
            ...p,
            computedStats: calculatePenguinStats(p.dna, p.name)
        }))
        .filter(p => {
            const matchRarity = filterRarity === 'all' || p.computedStats.rarity === filterRarity;
            const matchOnSale = sortBy !== 'onsale' || p.status === 'OnSale';
            return matchRarity && matchOnSale;
        })
        .sort((a, b) => {
            const statsA = a.computedStats;
            const statsB = b.computedStats;

            if (sortBy === 'price') return statsB.price - statsA.price;
            if (sortBy === 'TapPower') return statsB.tapValue - statsA.tapValue;
            if (sortBy === 'Passive') return statsB.passiveYield - statsA.passiveYield;

            if (sortBy === 'rarity') {
                const rarityOrder = { Legendary: 5, Mythical: 4, Epic: 3, Rare: 2, Common: 1 };
                return rarityOrder[statsB.rarity] - rarityOrder[statsA.rarity];
            }

            if (sortBy === 'oldest') {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }

            if (sortBy === 'newest') {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }

            return null
        });

    if (loading) return <Loader/>;

    const rarityStyles = {
        Common: 'bg-gray-500/60',
        Rare: 'bg-cyan-500/60',
        Epic: 'bg-purple-500/60',
        Mythical: 'bg-pink-600/60',
        Legendary: 'bg-yellow-500/60'
    };

    const sortOptions = [
        { id: 'rarity', label: 'Rarity' },
        { id: 'price', label: 'Price' },
        { id: 'newest', label: 'Newest' },
        { id: 'oldest', label: 'Oldest' },
        { id: 'TapPower', label: 'Tap Power' },
        { id: 'Passive', label: 'Passive' },
        { id: 'onsale', label: 'On Sale' },
    ];

    const rarityOptions = ['all', 'Common', 'Rare', 'Epic', 'Mythical', 'Legendary'];

    return (
        <div className="h-screen w-full flex flex-col bg-black/40 backdrop-blur-md relative overflow-hidden select-none">
            <Helmet>
                <title>Інвентар | PenguVerse</title>
            </Helmet>

            {/* Кнопка Back адаптована під мобільні відступи */}
            <button
                onClick={logOut}
                className="absolute top-4 left-4 md:top-6 md:left-6 z-[100] px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-white font-black transition-all uppercase text-xs backdrop-blur-md flex items-center gap-2"
            >
                <i className="fas fa-arrow-left"></i> Back
            </button>

            {/* Заголовок сторінки */}
            <div className="flex-none pt-16 md:pt-20 pb-4 md:pb-6">
                <h1 className="text-3xl md:text-5xl font-black text-white uppercase italic text-center tracking-tighter">
                    My <span className="text-purple-500">Collection</span>
                </h1>
            </div>

            {/* МОБІЛЬНІ СЕЛЕКТОРИ (показуються тільки на екранах < md) */}
            <div className="flex md:hidden gap-2 px-4 mb-6 w-full max-w-md mx-auto z-30">
                {/* Селектор Рідкості */}
                <div className="flex-1 flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase text-white/30 tracking-widest pl-1">Rarity</span>
                    <select
                        value={filterRarity}
                        onChange={(e) => {
                            setFilterRarity(e.target.value);
                            if (sortBy === 'onsale') setSortBy('rarity');
                        }}
                        className="w-full bg-[#0e0e10] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-black text-white focus:outline-none focus:border-cyan-500/50 transition-all uppercase tracking-wider"
                    >
                        {rarityOptions.map(r => (
                            <option key={r} value={r} className="bg-[#0e0e10] text-white">{r === 'all' ? 'All Rarities' : r}</option>
                        ))}
                    </select>
                </div>

                {/* Селектор Сортування */}
                <div className="flex-1 flex flex-col gap-1">
                    <span className="text-[9px] font-black uppercase text-white/30 tracking-widest pl-1">Sort By</span>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="w-full bg-[#0e0e10] border border-white/10 rounded-xl px-3 py-2.5 text-xs font-black text-white focus:outline-none focus:border-purple-500/50 transition-all uppercase tracking-wider"
                    >
                        {sortOptions.map(opt => (
                            <option key={opt.id} value={opt.id} className="bg-[#0e0e10] text-white">{opt.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ДЕСКТОПНІ КНОПКИ ФІЛЬТРІВ (приховуються на мобільних за допомогою hidden md:flex) */}
            <div className="hidden md:flex flex-wrap justify-center gap-2 mb-4 px-4">
                {rarityOptions.map(r => (
                    <button
                        key={r}
                        onClick={() => {
                            setFilterRarity(r);
                            if (sortBy === 'onsale') setSortBy('rarity');
                        }}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all
                        ${filterRarity === r
                            ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                            : 'bg-white/5 text-white/50 hover:bg-white/10'}`}
                    >
                        {r}
                    </button>
                ))}
            </div>

            {/* ДЕСКТОПНІ КНОПКИ СОРТУВАННЯ (приховуються на мобільних) */}
            <div className="hidden md:flex flex-wrap justify-center gap-3 mb-6 px-4">
                {sortOptions.map((btn) => (
                    <button
                        key={btn.id}
                        onClick={() => setSortBy(btn.id)}
                        className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all
                        ${sortBy === btn.id
                            ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                            : 'bg-white/5 text-white/50 hover:bg-white/10'}`}
                    >
                        {btn.label}
                    </button>
                ))}
            </div>

            {/* Контейнер із картками пінгвінів та кастомним скролом */}
            <div className="flex-grow overflow-y-auto px-4 pt-4 md:px-8 pb-32 custom-scrollbar">
                {sortedPenguins.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-white/20 font-black uppercase tracking-widest text-sm">No penguins found matching filters</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
                        {sortedPenguins.map((p) => {
                            const stats = p.computedStats;
                            const activeId = user?.activePenguin?._id || user?.activePenguin;
                            const isActive = activeId && String(p._id) === String(activeId);
                            const isOnSale = p.status === 'OnSale' || p.status === 'onsale';

                            return (
                                <motion.div
                                    layout
                                    key={p._id}
                                    initial={false}
                                    animate={{
                                        scale: isActive ? 1.02 : 1,
                                        borderColor: isActive ? "rgba(168, 85, 247, 1)" : "rgba(255, 255, 255, 0.1)",
                                    }}
                                    className={`relative flex flex-col items-center p-5 rounded-[2.5rem] transition-all duration-300
                                        ${isActive
                                        ? 'bg-gradient-to-b from-purple-900/40 to-black border-2 border-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.3)]'
                                        : isOnSale
                                            ? 'bg-gradient-to-b from-red-900/50 to-black border-2 border-red-500 shadow-[0_0_25px_rgba(239,68,68,0.2)] grayscale-[0.3]'
                                            : 'bg-white/5 border border-white/10 hover:border-white/20'
                                    }`}
                                >
                                    {isOnSale && (
                                        <div className="absolute top-16 right-4 z-20 bg-red-500/90 backdrop-blur-md px-4 py-1 rounded-full border border-red-400 shadow-xl">
                                            <span className="text-white font-black uppercase text-[10px] tracking-widest">On Sale</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/50 border border-white/10 backdrop-blur-md z-10">
                                        <span className="text-[12px] font-black uppercase tracking-widest text-green-500">
                                            {stats.price.toLocaleString()}$
                                        </span>
                                    </div>
                                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full ${rarityStyles[stats.rarity] || 'bg-gray-500'} border border-white/20 backdrop-blur-md z-10 shadow-lg`}>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-white">
                                            {stats.rarity}
                                        </span>
                                    </div>

                                    <div className="relative w-full h-[200px] flex items-center justify-center mb-8 mt-2">
                                        <div className="scale-[0.35] transform-gpu">
                                            <PenguinAssembler dna={p.dna} />
                                        </div>
                                    </div>

                                    <div className="w-full grid grid-cols-1 gap-2 mb-2">
                                        <div className="flex flex-col items-center justify-center p-2 rounded-2xl bg-black/40 border border-white/5">
                                            <p className="text-[13px] font-black uppercase tracking-widest text-green-400 text-center truncate w-full px-2">
                                                {p.name}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="w-full grid grid-cols-2 gap-2 mb-5">
                                        {[
                                            { label: 'Tap Power', value: `+(${stats.tapValue - 1} + 1)`, color: 'text-cyan-500/80' },
                                            { label: 'Passive', value: `${stats.passiveYield}/s`, color: 'text-green-500/80' },
                                            { label: 'Crit', value: `${(stats.critChance * 100)}% + х${stats.critMultiplier}`, color: 'text-yellow-500/80' },
                                            { label: 'DFO Rate', value: stats.dfoRate, color: 'text-purple-500/80' },
                                        ].map((item, index) => (
                                            <div key={index} className="flex flex-col items-center justify-center p-2 rounded-2xl bg-black/40 border border-white/5">
                                                <span className={`text-[9px] uppercase font-bold ${item.color} mb-0.5`}>{item.label}</span>
                                                <span className="text-white font-black text-sm sm:text-base truncate max-w-full">{item.value}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => !isOnSale && handleSetActive(p._id)}
                                        disabled={isOnSale}
                                        className={`w-full py-3.5 rounded-2xl font-black uppercase text-xs transition-all duration-300
                                        ${isActive
                                            ? 'bg-purple-600 text-white hover:bg-red-500'
                                            : isOnSale
                                                ? 'bg-white/5 text-white/20 cursor-not-allowed'
                                                : 'bg-white text-black hover:bg-cyan-400'}`}
                                    >
                                        {isActive ? 'Put Back' : isOnSale ? 'Listed on Market' : 'Select Hero'}
                                    </button>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};