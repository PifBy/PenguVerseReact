import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import axios from '../utils/axios';
import {getMe, setActivePenguinInState} from '../redux/features/auth/authSlice';
import PenguinAssembler from './PenguinAssembler';
import { calculatePenguinStats } from '../utils/penguinMath';
import { Loader } from './Loader';
import {createListing} from "../redux/features/marketplace/marketplaceSlice";

const RARITY_STYLES = {
    Common: 'bg-gray-500',
    Rare: 'bg-cyan-500',
    Epic: 'bg-purple-500',
    Mythical: 'bg-pink-600',
    Legendary: 'bg-yellow-500'
};

const StatBadge = ({ label, value, color }) => (
    <div className="flex flex-col items-center p-1 rounded-lg bg-black/40 border border-white/5">
        <span className={`text-[12px] uppercase font-bold tracking-tighter ${color}`}>{label}</span>
        <span className="text-white font-black text-[12px]">{value}</span>
    </div>
);

const SellModal = ({ onClose }) => {
    const dispatch = useDispatch();
    const [penguins, setPenguins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [priceFuin, setPriceFuin] = useState('');
    const [priceDFO, setPriceDFO] = useState('');
    const [listing, setListing] = useState(false);

    const [priceMode, setPriceMode] = useState('fuin');

    useEffect(() => {
        axios.get('/penguin/my').then(({ data }) => {
            setPenguins(data.filter(p => p?.status === 'Idle'));
            setLoading(false);
        });
    }, []);

    const handleSelect = (p) => {
        if (selected?._id === p._id ) {
            setSelected(null);
            setPriceFuin('');
            setPriceDFO('');
        } else {
            setSelected(p);
        }
    }

    const handleList = async () => {
        const fuin = Number(priceFuin) || 0;
        const dfo = Number(priceDFO) || 0;

        if (!selected) return toast.error('Select a penguin');
        if (fuin <= 0 && dfo <= 0) return toast.error('Set at least one price');


        try {
            setListing(true);
            await dispatch(createListing({
                penguinId: selected._id,
                priceFuin: fuin,
                priceDFO: dfo,
            })).unwrap()
            dispatch(setActivePenguinInState(null));

            await dispatch(getMe());
            toast.success(`${selected.name} listed for sale!`);
            onClose();
        } catch (e) {
            toast.error('Failed to list penguin');
        } finally {
            setListing(false);
        }
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200]"
            />
            <motion.div
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25 }}
                className="fixed bottom-0 left-0 right-0 h-[85%] bg-gradient-to-b from-gray-900 to-black
                border-t-2 border-cyan-400/30 rounded-t-[3rem] z-[210] p-6 overflow-hidden flex flex-col"
            >
                <div onClick={onClose}
                     className="w-16 h-1.5 bg-gray-700 rounded-full mx-auto mb-5 cursor-pointer hover:bg-cyan-400 transition-colors"
                />
                <h2 className="text-2xl font-black text-white uppercase italic text-center mb-5">
                    Select <span className="text-cyan-400">Penguin</span> to Sell
                </h2>

                {loading ? <Loader /> : (
                    <>
                        <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-2 sm:grid-cols-5 gap-3 mb-1 pr-1">
                            {penguins.length === 0 && (
                                <p className="col-span-full text-center text-white/30 font-black uppercase">
                                    No available penguins
                                </p>
                            )}
                            {penguins.map(p => {
                                const stats = calculatePenguinStats(p.dna, p.name);
                                const isSelected = selected?._id === p._id;
                                return (
                                    <div key={p._id}
                                         onClick={() => handleSelect(p)}
                                         className={`relative mb-4 flex flex-col items-center p-3 rounded-2xl cursor-pointer
                                                    border-2 transition-all ${isSelected
                                                         ? 'border-cyan-400 bg-cyan-500/10'
                                                         : 'border-white/10 bg-white/5 hover:border-white/20'}`}
                                    >
                                        <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full ${RARITY_STYLES[stats.rarity]} text-[11px] 
                                        font-black text-white uppercase tracking-widest z-20`}>
                                            {p.rarity}
                                        </div>
                                        <div className="relative w-full h-[180px] flex items-center justify-center mb-2 overflow-hidden bg-black/20 rounded-xl mt-1">
                                            <div className="scale-[0.3] transform-gpu select-none origin-center">
                                                <PenguinAssembler dna={p.dna} />
                                            </div>
                                        </div>
                                        <p className="text-white font-black text-center text-sm truncate w-full px-2 border-t border-white/5 pt-2 mb-2">
                                            {p.name}
                                        </p>
                                        <p className="text-green-600 font-black text-center text-sm truncate w-full px-2 border-t border-white/5 pt-2 mb-2">
                                            min <span className="text-green-400 text-[16px]">{p.price.toLocaleString()}</span> $FUIN
                                        </p>

                                        <div className="w-full grid grid-cols-2 gap-1">
                                            <StatBadge label="Tap" value={`+${stats.yieldPerTap ?? p.yieldPerTap ?? 1}`} color="text-cyan-400" />
                                            <StatBadge label="Pass/s" value={`${stats.passiveYieldPerHour ?? p.passiveYieldPerHour ?? 0}`} color="text-green-400" />
                                            <StatBadge label="Crit and ×Mult" value={`${((stats.critChance ?? p.critChance ?? 0) * 100).toFixed(0)}% + ×${stats.critMultiplier ?? p.critMultiplier ?? 1}`} color="text-yellow-400" />
                                            <StatBadge label="DFO rate" value={`${stats.dfoRate ?? p.dfoRate ?? 0}`} color="text-purple-400" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {selected && (
                            <div className="flex-none pt-4 pb-2 border-t border-white/10 bg-gray-900/60 backdrop-blur-sm px-2 rounded-b-3xl">
                                <div className="flex gap-2 justify-center mb-3">
                                    {[
                                        { id: 'fuin', label: '$FUIN', accent: 'bg-cyan-600' },
                                        { id: 'dfo',  label: '$DFO',  accent: 'bg-purple-600' },
                                        { id: 'both', label: 'Both',  accent: 'bg-gradient-to-r from-cyan-600 to-purple-600' },
                                    ].map(m => (
                                        <button
                                            key={m.id}
                                            onClick={() => {
                                                setPriceMode(m.id);
                                                if (m.id === 'fuin') setPriceDFO('');
                                                if (m.id === 'dfo')  setPriceFuin('');
                                            }}
                                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase transition-all
                                            ${priceMode === m.id ? `${m.accent} text-white` : 'bg-white/5 text-white/40 hover:bg-white/10'}`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex gap-2 max-w-lg mx-auto items-end">

                                    <div className="flex-1 flex flex-col gap-2">
                                        {(priceMode === 'fuin' || priceMode === 'both') && (
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    max="1000000000"
                                                    value={priceFuin}
                                                    onChange={e => setPriceFuin(e.target.value)}
                                                    placeholder="Price in $FUIN"
                                                    className="w-full py-3 px-4 pr-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/30
                                                    text-white font-black placeholder:text-white/20 outline-none
                                                    focus:border-cyan-400 transition-all"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-cyan-400 font-black">FUIN</span>
                                                <div className="flex gap-1 mt-1">
                                                    {[1000, 10000, 100000].map(val => (
                                                        <button key={val}
                                                                onClick={() => setPriceFuin(prev => String(Number(prev || 0) + val))}
                                                                className="text-[9px] bg-white/5 hover:bg-cyan-500/20 text-white/40 hover:text-cyan-300 px-2 py-0.5 rounded-lg border border-white/10 transition-all"
                                                        >
                                                            +{val >= 1000 ? `${val/1000}k` : val}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {priceFuin > 0 && (
                                            <div className="absolute -top-6 left-2 animate-fade-in">
                                                <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md border border-cyan-400/20">
                                                    {Number(priceFuin).toLocaleString('ua-UA')} $FUIN
                                                </span>
                                            </div>
                                        )}
                                        {priceDFO > 0 && (
                                            <div className="absolute -top-6 right-2 animate-fade-in">
                                                <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md border border-cyan-400/20">
                                                    {Number(priceDFO).toLocaleString('ua-UA')} DFO
                                                </span>
                                            </div>
                                        )}

                                        {(priceMode === 'dfo' || priceMode === 'both') && (
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    max="1000000000"
                                                    value={priceDFO}
                                                    onChange={e => setPriceDFO(e.target.value)}
                                                    placeholder="Price in $DFO"
                                                    className="w-full py-3 px-4 pr-16 rounded-2xl bg-purple-500/10 border border-purple-400/30
                                                    text-white font-black placeholder:text-white/20 outline-none
                                                    focus:border-purple-400 transition-all"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-purple-400 font-black">DFO</span>
                                                <div className="flex gap-1 mt-1">
                                                    {[1, 10, 100].map(val => (
                                                        <button key={val}
                                                                onClick={() => setPriceDFO(prev => String(Number(prev || 0) + val))}
                                                                className="text-[9px] bg-white/5 hover:bg-purple-500/20 text-white/40 hover:text-purple-300 px-2 py-0.5 rounded-lg border border-white/10 transition-all"
                                                        >
                                                            +{val}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={handleList}
                                        disabled={listing}
                                        className="px-6 py-3 rounded-2xl bg-cyan-500 text-white font-black uppercase self-start
                                        hover:bg-cyan-400 transition-all disabled:opacity-50 shadow-lg shadow-cyan-500/20 whitespace-nowrap"
                                    >
                                        {listing ? '...' : 'List'}
                                    </button>
                                </div>

                                {(Number(priceFuin) > 0 || Number(priceDFO) > 0) && (
                                    <div className="flex gap-2 justify-center mt-2 flex-wrap">
                                        {Number(priceFuin) > 0 && (
                                            <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md border border-cyan-400/20">
                                                {Number(priceFuin).toLocaleString('ua-UA')} $FUIN
                                            </span>
                                        )}
                                        {Number(priceDFO) > 0 && (
                                            <span className="text-[10px] text-purple-400 font-black uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md border border-purple-400/20">
                                                {Number(priceDFO).toLocaleString('ua-UA')} $DFO
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </motion.div>
        </>
    );
};

export default SellModal;