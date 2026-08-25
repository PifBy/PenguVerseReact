import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
    fetchListings,
    buyListing,
    cancelListing,
    fetchSalesHistory
} from '../redux/features/marketplace/marketplaceSlice';
import { getMe } from '../redux/features/auth/authSlice';
import PenguinAssembler from '../components/PenguinAssembler';
import { BalanceHeader } from '../components/BalanceHeader';
import { Loader } from '../components/Loader';
import SellModal from '../components/SellModal';
import {Helmet} from "react-helmet-async";

const RARITY_STYLES = {
    Common:    'bg-gray-500/60',
    Rare:      'bg-cyan-500/60',
    Epic:      'bg-purple-500/60',
    Mythical:  'bg-pink-600/60',
    Legendary: 'bg-yellow-500/60'
}

const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString('ua-UA', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}

export const MarketplacePage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { listings, salesHistory, isLoading, historyLoading } = useSelector(state => state.marketplace)
    const { user } = useSelector(state => state.auth);
    const { clicks: balance } = useSelector(state => state.game);
    const dfoBalance = useSelector(state => state.auth.user?.dfoBalance ?? 0)

    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState('newest');
    const [currency, setCurrency] = useState('all');
    const [buyingId, setBuyingId] = useState(null);
    const [showSellModal, setShowSellModal] = useState(false);
    const [view, setView] = useState('active');

    const [isSortOpen, setIsSortOpen] = useState(false);

    useEffect(() => {
        if (view === 'active') {
            dispatch(fetchListings());
        } else if (view === 'history') {
            dispatch(fetchSalesHistory({ mySales: false }));
        } else if (view === 'myHistory') {
            dispatch(fetchSalesHistory({ mySales: true }));
        }
    }, [dispatch, view]);

    const rarities = ['all', 'Common', 'Rare', 'Epic', 'Mythical', 'Legendary'];

    const filtered = listings
        .filter(l => {
            if (filter !== 'all' && l.rarity !== filter) return false;
            if (currency === 'fuin') {
                return l.priceFuin > 0 && (l.priceDFO === 0 || !l.priceDFO);
            }
            if (currency === 'dfo') {
                return l.priceDFO > 0 && (l.priceFuin === 0 || !l.priceFuin);
            }
            return true;
        })
        .sort((a, b) => {
            const priceKey = currency === 'dfo' ? 'priceDFO' : 'priceFuin';
            if (sort === 'cheapest')  return (a[priceKey] || 0) - (b[priceKey] || 0);
            if (sort === 'expensive') return (b[priceKey] || 0) - (a[priceKey] || 0);
            if (sort === 'newest')    return new Date(b.createdAt) - new Date(a.createdAt);
            return new Date(a.createdAt) - new Date(b.createdAt);
        })

    const handleBuy = async (listing) => {
        if (balance < listing.priceFuin) {
            return toast.error('Not enough FUIN!.');
        }
        if (dfoBalance < listing.priceDFO) {
            return toast.error('Not enough DFO!');
        }
        if (listing.sellerId === user?._id) {
            return toast.error("Can't buy your own penguin!");
        }

        try {
            setBuyingId(listing._id);
            await dispatch(buyListing(listing._id)).unwrap();
            dispatch(getMe());
            toast.success(`${listing.penguinName} purchased!`);
        } catch (e) {
            toast.error('Purchase failed');
        } finally {
            setBuyingId(null);
        }
    }

    const handleCancel = async (listingId) => {
        try {
            await dispatch(cancelListing(listingId)).unwrap();
            toast.success("Listing removed from market!");
            dispatch(fetchListings());
        } catch (e) {
            toast.error(e.message || "Failed to cancel listing");
        }
    };

    const renderActionButton = (listing) => {
        const isOwn = listing?.sellerId?.toString() === user?._id?.toString();
        const canAfford =
            (listing.priceFuin === 0 || balance >= listing.priceFuin) &&
            (listing.priceDFO  === 0 || dfoBalance >= listing.priceDFO);

        const needFuin = listing.priceFuin > 0 && balance < listing.priceFuin;
        const needDFO = listing.priceDFO > 0 && dfoBalance < listing.priceDFO;

        const isBuying = buyingId === listing._id;

        if (isOwn) {
            return (
                <button
                    onClick={() => handleCancel(listing._id)}
                    className="w-full py-3 rounded-2xl font-black uppercase text-sm
                           bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                >
                    Cancel Listing
                </button>
            );
        }

        if (!canAfford) {
            return (
                <button disabled className="w-full py-3 text-[12px] rounded-2xl font-black uppercase text-sm bg-white/5 text-white/20 cursor-not-allowed">
                    {needFuin && <span>Need {(listing.priceFuin - balance).toLocaleString()} $FUIN</span>}
                    {needDFO  && <span>Need {(listing.priceDFO - dfoBalance).toLocaleString()} $DFO</span>}
                </button>
            );
        }

        return (
            <button
                onClick={() => handleBuy(listing)}
                disabled={isBuying}
                className={`w-full py-3 rounded-2xl font-black uppercase text-sm transition-all
                ${isBuying ? 'bg-cyan-700 text-white cursor-wait' : 'bg-cyan-500 text-white hover:bg-cyan-400'}`}
            >
                {isBuying ? 'Buying...' : 'Buy Now'}
            </button>
        );
    };

    const SaleRow = ({ sale, index}) => {
        const isMyPage = view === 'myHistory';
        const isSeller = sale.sellerId?.toString() === user?._id?.toString();
        const isBuyer = sale.buyerId?.toString() === user?._id?.toString();

        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="bg-white/5 border border-white/10 p-4 rounded-2xl
                           hover:bg-white/8 hover:border-white/20 transition-all"
            >
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-black/40 flex items-center justify-center border border-white/10">
                        <span className="text-2xl">🐧</span>
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-white font-black text-sm uppercase italic truncate">
                                {sale.penguinName}
                            </p>
                            {sale.rarity && (
                                <span className={`text-[12px] font-black uppercase px-2 py-0.5 rounded-full ${RARITY_STYLES[sale.rarity]} text-white`}>
                                    {sale.rarity}
                                </span>
                            )}
                            <div className="flex flex-wrap gap-2 my-1">
                                <span className="text-[11px] font-black text-cyan-400 bg-cyan-400/10 px-1.5 rounded">
                                    ⚡{sale.yieldPerTap || '?'}
                                </span>
                                <span className="text-[11px] font-black text-green-400 bg-green-400/10 px-1.5 rounded">
                                    ⏳{sale.passiveYieldPerHour || '?'}/s
                                </span>
                                <span className="text-[11px] font-black text-yellow-400 bg-yellow-400/10 px-1.5 rounded">
                                    🔥{sale.critChance * 100 || '?'}% + x{sale.critMultiplier}
                                </span>
                                <span className="text-[11px] font-black text-purple-400 bg-purple-400/10 px-1.5 rounded">
                                    🟣{sale.dfoRate || '?'}/s
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                            {isMyPage ? (
                                isSeller ? (
                                    <>
                                        <span className="text-[12px] text-white/30 font-bold uppercase">You sold</span>
                                        <span className="text-[12px] text-white/20">→</span>
                                        <span className="text-[12px] text-green-400 font-black uppercase">
                                            {sale.buyerName || 'Player'}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-[12px] text-white/30 font-bold uppercase">You bought from</span>
                                        <span className="text-[12px] text-white/20">←</span>
                                        <span className="text-[12px] text-cyan-400 font-black uppercase">
                                            {sale.sellerName}
                                        </span>
                                    </>
                                )
                            ) : (
                                <>
                                    <span className={`text-[12px] font-black uppercase ${isSeller ? 'text-yellow-400' : 'text-white/50'}`}>
                                        {sale.sellerName}
                                    </span>
                                    <span className="text-[12px] text-white/20 font-bold">→</span>
                                    <span className={`text-[12px] font-black uppercase ${isBuyer ? 'text-yellow-400' : 'text-white/50'}`}>
                                        {sale.buyerName || 'Unknown'}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="text-right shrink-0">
                        <p className="text-cyan-400 font-black text-sm mb-1">
                            {sale.priceFuin.toLocaleString()}
                            <span className="text-cyan-400/70 text-[12px] ml-1">$FUIN</span>
                        </p>
                        {sale.priceDFO > 0 && (
                            <p className="text-purple-400 font-black text-xs mb-1">
                                {sale.priceDFO.toLocaleString()}
                                <span className="text-purple-400/70 text-[12px] ml-1">$DFO</span>
                            </p>
                        )}
                        <p className="text-[12px] text-white/40 font-bold">
                            {formatDate(sale.soldAt)}
                        </p>
                    </div>
                </div>
            </motion.div>
        );
    }

    const isHistoryView = view === 'history' || view === 'myHistory';
    const isHistoryViewMy = view === 'myHistory';

    return (
        <>
            <Helmet>
                <title>МаркетПлейс | PenguVerse</title>
            </Helmet>
            <div className="h-screen w-full flex flex-col bg-black/60 backdrop-blur-sm select-none relative overflow-hidden">
                <BalanceHeader />

                {/* КОНТЕЙНЕР НАВІГАЦІЙНИХ КНОПОК: Адаптивне позиціонування, без наповзань */}
                <div className="w-full max-w-7xl mx-auto px-4 md:px-8 mt-24 flex items-center justify-between z-30 shrink-0">
                    <button
                        onClick={() => navigate('/game')}
                        className="px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2"
                    >
                        <i className="fas fa-arrow-left"></i> Back
                    </button>

                    <button
                        onClick={() => setShowSellModal(true)}
                        className="px-4 py-2 bg-cyan-500 rounded-full text-white text-[11px] font-black uppercase tracking-widest hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20"
                    >
                        + Sell Penguin
                    </button>
                </div>

                {/* ЗАГОЛОВОК СТОРІНКИ ТА ВІДЖЕТИ ТАБІВ */}
                <div className="pt-4 pb-4 flex flex-col items-center shrink-0 px-4">
                    <h1 className="text-3xl md:text-4xl font-black text-white uppercase italic text-center mb-4 tracking-tighter">
                        🐧 <span className="text-cyan-400">Market</span>place
                    </h1>

                    <div className="flex bg-black/40 p-1 rounded-2xl border border-white/10 mb-4 backdrop-blur-md max-w-full overflow-x-auto custom-scrollbar">
                        {[
                            { id: 'active', label: '🛒 Market', color: 'bg-cyan-600' },
                            { id: 'history', label: '📜 All Sales', color: 'bg-purple-600' },
                            { id: 'myHistory', label: '💎 My Sales', color: 'bg-pink-600' }
                        ].map(v => (
                            <button
                                key={v.id}
                                onClick={() => setView(v.id)}
                                className={`px-4 sm:px-6 py-2 rounded-xl font-black uppercase text-xs transition-all duration-300 whitespace-nowrap
                                ${view === v.id ? `${v.color} text-white shadow-lg` : 'text-white/40 hover:text-white'}`}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>

                    {/* СТАТИСТИКА УГОД */}
                    {isHistoryViewMy && salesHistory.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="max-w-4xl mx-auto w-full mb-2"
                        >
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 max-h-[140px] overflow-y-auto sm:overflow-visible p-1 custom-scrollbar">
                                {[
                                    { label: 'Total Deals', value: salesHistory.length, icon: '🤝', color: 'text-white' },
                                    {
                                        label: 'Earned FUIN',
                                        value: salesHistory.filter(deal => deal.sellerId === user?._id).reduce((sum, deal) => sum + (deal.priceFuin || 0), 0).toLocaleString(),
                                        icon: '🪙', color: 'text-green-400'
                                    },
                                    {
                                        label: 'Spent FUIN',
                                        value: salesHistory.filter(deal => deal.buyerId === user?._id).reduce((sum, deal) => sum + (deal.priceFuin || 0), 0).toLocaleString(),
                                        icon: '🪙', color: 'text-red-400'
                                    },
                                    {
                                        label: 'Earned DFO',
                                        value: salesHistory.filter(deal => deal.sellerId === user?._id).reduce((sum, deal) => sum + (deal.priceDFO || 0), 0).toLocaleString(),
                                        icon: '💎', color: 'text-green-400'
                                    },
                                    {
                                        label: 'Spent DFO',
                                        value: salesHistory.filter(deal => deal.buyerId === user?._id).reduce((sum, deal) => sum + (deal.priceDFO || 0), 0).toLocaleString(),
                                        icon: '💎', color: 'text-red-400'
                                    },
                                ].map((stat, index) => (
                                    <div key={index} className="bg-white/5 border border-white/10 p-2 rounded-xl backdrop-blur-md text-center flex flex-col justify-center min-w-0">
                                        <p className="text-[9px] font-black uppercase text-white/30 truncate">{stat.label}</p>
                                        <p className={`text-xs font-black truncate ${stat.color}`}>{stat.icon} {stat.value}</p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* МОБІЛЬНА ПАНЕЛЬ ФІЛЬТРІВ (для екранів < lg) */}
                    {view === 'active' && (
                        <div className="w-full max-w-4xl mx-auto z-40">

                            {/* Мобільні селектори */}
                            <div className="flex lg:hidden flex-col sm:flex-row gap-2 w-full bg-white/5 border border-white/10 p-3 rounded-2xl backdrop-blur-xl">
                                <div className="flex-1 flex flex-col gap-1">
                                    <span className="text-[9px] font-black uppercase text-white/30 tracking-widest pl-1">Rarity</span>
                                    <select
                                        value={filter}
                                        onChange={(e) => setFilter(e.target.value)}
                                        className="w-full bg-[#0e0e10] border border-white/10 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-cyan-500/50 uppercase tracking-wider"
                                    >
                                        {rarities.map(r => (
                                            <option key={r} value={r} className="bg-[#0e0e10] text-white">{r === 'all' ? 'All Rarities' : r}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-row gap-2 flex-1">
                                    <div className="flex-1 flex flex-col gap-1">
                                        <span className="text-[9px] font-black uppercase text-white/30 tracking-widest pl-1">Currency</span>
                                        <select
                                            value={currency}
                                            onChange={(e) => setCurrency(e.target.value)}
                                            className="w-full bg-[#0e0e10] border border-white/10 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-cyan-500/50 uppercase tracking-wider"
                                        >
                                            <option value="all">ALL</option>
                                            <option value="fuin">🪙 $FUIN</option>
                                            <option value="dfo">💎 $DFO</option>
                                        </select>
                                    </div>

                                    <div className="flex-1 flex flex-col gap-1">
                                        <span className="text-[9px] font-black uppercase text-white/30 tracking-widest pl-1">Sort</span>
                                        <select
                                            value={sort}
                                            onChange={(e) => setSort(e.target.value)}
                                            className="w-full bg-[#0e0e10] border border-white/10 rounded-xl px-3 py-2 text-xs font-black text-white focus:outline-none focus:border-purple-500/50 uppercase tracking-wider"
                                        >
                                            <option value="newest">Newest</option>
                                            <option value="oldest">Oldest</option>
                                            <option value="cheapest">Cheapest</option>
                                            <option value="expensive">Most Expensive</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* ДЕСКТОПНА ПАНЕЛЬ ФІЛЬТРІВ (показується тільки на екранах >= lg завдяки hidden lg:flex) */}
                            <div className="hidden lg:flex w-fit items-center justify-between gap-4 bg-white/5 border border-white/10 p-3 rounded-[2rem] backdrop-blur-xl">
                                <div className="flex items-center gap-1">
                                    <span className="text-[12px] font-black text-white/20 uppercase mr-2">Rarity:</span>
                                    <div className="flex bg-black/20 p-1 rounded-full border border-white/5">
                                        {rarities.map(r => (
                                            <button
                                                key={r}
                                                onClick={() => setFilter(r)}
                                                className={`px-4 py-1.5 rounded-full text-[12px] font-black uppercase transition-all
                                                ${filter === r ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'text-white/40 hover:text-white'}`}
                                            >
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <span className="text-[12px] font-black text-white/30 uppercase ml-2">Currency:</span>
                                    <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
                                        {[
                                            { id: 'all',  label: 'ALL' },
                                            { id: 'fuin', label: '🪙' },
                                            { id: 'dfo',  label: '💎' },
                                        ].map(c => (
                                            <button
                                                key={c.id}
                                                onClick={() => setCurrency(c.id)}
                                                className={`w-10 h-8 flex items-center justify-center rounded-full text-[12px] transition-all
                                                ${currency === c.id ? 'bg-cyan-500 text-white shadow-inner' : 'hover:bg-white/5 text-white/40'}`}
                                            >
                                                {c.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="relative min-w-[160px] z-[200]">
                                        <button
                                            onClick={() => setIsSortOpen(!isSortOpen)}
                                            className="w-full bg-black/40 hover:bg-black/60 text-white text-[12px] font-black uppercase py-2.5 px-4 rounded-full border border-white/10 flex items-center justify-between transition-all"
                                        >
                                            <span>{sort.replace(/([A-Z])/g, ' $1')}</span>
                                            <i className={`fas fa-chevron-down text-[12px] transition-transform ${isSortOpen ? 'rotate-180' : ''}`}></i>
                                        </button>

                                        <AnimatePresence>
                                            {isSortOpen && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 5 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    className="absolute top-full left-0 right-0 z-[200] bg-[#1a1a1a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl"
                                                >
                                                    {[
                                                        { id: 'newest', label: 'Newest' },
                                                        { id: 'oldest', label: 'Oldest' },
                                                        { id: 'cheapest', label: 'Cheapest' },
                                                        { id: 'expensive', label: 'Most Expensive' },
                                                    ].map(option => (
                                                        <button
                                                            key={option.id}
                                                            onClick={() => {
                                                                setSort(option.id);
                                                                setIsSortOpen(false);
                                                            }}
                                                            className={`z-[200] w-full text-left px-4 py-3 text-[12px] font-black uppercase transition-colors
                                                            ${sort === option.id ? 'bg-cyan-500 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
                                                        >
                                                            {option.label}
                                                        </button>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}
                </div>

                {/* КОНТЕНТНА ЗОНА ЗІ СКРОЛОМ */}
                <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-32 custom-scrollbar">
                    {isHistoryView ? (
                        (historyLoading ? <Loader /> : (
                            <div className="max-w-2xl mx-auto w-full space-y-3">
                                {salesHistory.length === 0 ? (
                                    <div className="text-center py-20 text-white/20 font-black uppercase text-xl">
                                        {view === 'myHistory' ? 'You have no deals' : 'History is empty'}
                                    </div>
                                ) : (
                                    salesHistory.map((sale, i) => (
                                        <SaleRow key={sale._id} sale={sale} index={i} />
                                    ))
                                )}
                            </div>
                        ))
                    ) : (
                        (isLoading ? <Loader /> : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-16 max-w-7xl mx-auto w-full">
                                {filtered.length === 0 && (
                                    <div className="col-span-full text-center text-white/30 font-black uppercase text-xl py-20">
                                        No listings found
                                    </div>
                                )}
                                {filtered.map(listing => {
                                    const isOwn = listing?.sellerId?.toString() === user?._id?.toString();
                                    const rarityColorClass = RARITY_STYLES[listing.rarity];
                                    return (
                                        <motion.div
                                            key={listing._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="relative flex flex-col max-h-[550px] p-4 rounded-[2.5rem] bg-[#151515] border border-white/5
                                            hover:border-white/20 transition-all duration-500 group overflow-hidden"
                                        >
                                            <div className={`absolute -top-20 -right-20 w-40 h-40 blur-[80px] opacity-20 rounded-full ${rarityColorClass}`} />

                                            <div className="flex justify-between items-center mb-3 z-10 px-1">
                                                <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5">
                                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                                    <span className="text-[11px] font-black text-white/70">
                                                            {isOwn ? '👑 You' : listing.sellerName}
                                                        </span>
                                                </div>
                                                <div className={`${rarityColorClass} px-3 py-1 rounded-full border border-white/20 shadow-lg`}>
                                                        <span className="text-[11px] font-black uppercase text-white tracking-wider">
                                                            {listing.rarity}
                                                        </span>
                                                </div>
                                            </div>

                                            <div className="relative w-full h-[180px] flex items-center justify-center mb-4
                                                    bg-gradient-to-b from-white/5 to-transparent rounded-[2rem] overflow-hidden group-hover:from-white/10 transition-colors">
                                                <div className="scale-[0.3] transform-gpu select-none origin-center transition-transform duration-500 group-hover:scale-[0.32]">
                                                    <PenguinAssembler dna={listing.penguinId?.dna || ''} />
                                                </div>
                                            </div>

                                            <div className="px-1 z-10 text-center flex-1 flex flex-col justify-between">
                                                <div>
                                                    <h3 className="text-white font-black text-base truncate uppercase tracking-tight">
                                                        {listing.penguinName}
                                                    </h3>
                                                    <h3 className="text-[10px] font-bold text-yellow-300/70 uppercase tracking-widest mb-2">
                                                        Minted: {formatDate(listing.createdAt)}
                                                    </h3>

                                                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                                                        {[
                                                            { label: 'Yield', value: `+${listing.yieldPerTap}`, icon: '⚡', color: 'text-cyan-400' },
                                                            { label: 'Passive', value: `${listing.passiveYieldPerHour}/s`, icon: '⏳', color: 'text-green-400' },
                                                            { label: 'Critical', value: `${listing.critChance * 100}% + ×${listing.critMultiplier}`, icon: '🔥', color: 'text-yellow-400' },
                                                            { label: 'DFO Rate', value: listing.dfoRate, icon: '💎', color: 'text-purple-400' },
                                                        ].map((s, i) => (
                                                            <div key={i} className="flex flex-col p-1 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-colors min-w-0">
                                                                <div className="flex items-center justify-center gap-1">
                                                                    <span className="text-[11px]">{s.icon}</span>
                                                                    <span className="text-[9px] uppercase font-black text-white/30 tracking-tighter truncate">{s.label}</span>
                                                                </div>
                                                                <span className={`font-black text-xs truncate ${s.color}`}>{s.value}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <div className="flex items-baseline justify-center gap-1.5 bg-black/20 py-1.5 rounded-2xl">
                                                        {listing.priceFuin > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                    <span className="text-cyan-400 font-black text-base">
                                                                        {listing.priceFuin.toLocaleString()}
                                                                    </span>
                                                                <span className="text-cyan-400/50 text-[10px] font-black uppercase">$FUIN</span>
                                                            </div>
                                                        )}
                                                        {listing.priceFuin > 0 && listing.priceDFO > 0 && <span className="text-white/10 mx-1">|</span>}
                                                        {listing.priceDFO > 0 && (
                                                            <div className="flex items-center gap-1">
                                                                    <span className="text-purple-400 font-black text-base">
                                                                        {listing.priceDFO.toLocaleString()}
                                                                    </span>
                                                                <span className="text-purple-400/50 text-[10px] font-black uppercase">$DFO</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="transform transition-transform active:scale-95">
                                                        {renderActionButton(listing)}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )
                                })}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <AnimatePresence>
                {showSellModal && (
                    <SellModal onClose={() => {
                        setShowSellModal(false);
                        dispatch(fetchListings());
                    }} />
                )}
            </AnimatePresence>
        </>
    )
}