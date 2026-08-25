import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PenguinAssembler from '../components/PenguinAssembler';
import { calculatePenguinStats } from '../utils/penguinMath';

const RANKS = [
    { name: 'Ice Hatchling',   min: 0,       color: '#94a3b8', icon: '🥚' },
    { name: 'Frost Chick',     min: 10000,    color: '#67e8f9', icon: '🐣' },
    { name: 'Snow Surfer',     min: 100000,   color: '#22d3ee', icon: '🏄' },
    { name: 'Arctic Warrior',  min: 500000,   color: '#a78bfa', icon: '⚔️'  },
    { name: 'Blizzard Lord',   min: 2000000,  color: '#f472b6', icon: '🌪️' },
    { name: 'Penguin God',     min: 10000000, color: '#fbbf24', icon: '👑' },
];

const getRank = (balance) => {
    let rank = RANKS[0];
    for (const r of RANKS) {
        if (balance >= r.min) rank = r;
    }
    return rank;
};

const getNextRank = (balance) => {
    for (let i = RANKS.length - 1; i >= 0; i--) {
        if (balance >= RANKS[i].min) {
            return RANKS[i + 1] || null;
        }
    }
    return RANKS[1];
};

// ─── Stat Card ───────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, type: 'spring', stiffness: 120 }}
        className="relative group bg-black/50 border border-white/8 rounded-2xl p-4
            hover:border-white/20 transition-all overflow-hidden"
    >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
             style={{ background: `radial-gradient(circle at 50% 0%, ${color}15, transparent 70%)` }} />
        <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{icon}</span>
            <span className="text-[10px] text-white/30 uppercase tracking-widest font-black">{label}</span>
        </div>
        <div className="text-xl font-black" style={{ color }}>{value}</div>
    </motion.div>
);

// ─── Achievement Badge ───────────────────────────────────────────────────────────
const AchievementBadge = ({ icon, label, unlocked, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay, type: 'spring' }}
        className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-all
            ${unlocked
            ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
            : 'bg-white/3 border-white/5 text-white/20 grayscale'
        }`}
    >
        <span className="text-2xl">{icon}</span>
        <span className="text-[9px] font-black uppercase tracking-wider text-center leading-tight max-w-[60px]">{label}</span>
    </motion.div>
);

// ─── Edit Username Modal ─────────────────────────────────────────────────────────
const EditUsernameModal = ({ currentName, onClose, onSave }) => {
    const [value, setValue] = useState(currentName || '');
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="bg-gray-950 border border-white/10 rounded-3xl p-8 w-full max-w-sm"
            >
                <h3 className="text-white font-black text-xl uppercase tracking-tight mb-6">Edit Username</h3>
                <input
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    maxLength={20}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3
                        text-white font-black focus:outline-none focus:border-cyan-400/50 mb-4"
                    placeholder="Username..."
                    autoFocus
                />
                <div className="flex gap-3">
                    <button onClick={onClose}
                            className="flex-1 py-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 font-black text-sm uppercase">
                        Cancel
                    </button>
                    <button onClick={() => onSave(value)}
                            className="flex-1 py-3 bg-cyan-500 rounded-2xl text-black font-black text-sm uppercase hover:bg-cyan-400 transition-colors">
                        Save
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

// ─── MAIN PROFILE PAGE ────────────────────────────────────────────────────────────
export const ProfilePage = () => {
    const navigate = useNavigate();
    const { user } = useSelector(state => state.auth);
    const { clicks } = useSelector(state => state.game);

    const [showEditModal, setShowEditModal] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    if (!user) return null;

    const balance = clicks || user?.fuinBalance || 0;
    const rank = getRank(balance);
    const nextRank = getNextRank(balance);
    const rankProgress = nextRank
        ? Math.min(((balance - rank.min) / (nextRank.min - rank.min)) * 100, 100)
        : 100;

    const activeDna = user?.activePenguin?.dna;
    const activeName = user?.activePenguin?.name;
    const stats = activeDna ? calculatePenguinStats(activeDna, activeName) : null;

    const penguinCount = user?.inventory?.length || 0;
    const questsDone = user?.completedQuests?.length || 0;

    // Reg date
    const joinedAt = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : 'Unknown';

    // Achievements
    const achievements = [
        { icon: '🐧', label: 'First Pingu',    unlocked: penguinCount >= 1 },
        { icon: '💎', label: '10K Club',        unlocked: balance >= 10000 },
        { icon: '🔱', label: '5 Penguins',      unlocked: penguinCount >= 5 },
        { icon: '⚡', label: 'Quest Master',    unlocked: questsDone >= 5 },
        { icon: '🌊', label: '100K Wave',        unlocked: balance >= 100000 },
        { icon: '👑', label: 'Penguin God',     unlocked: balance >= 1000000 },
        { icon: '🎯', label: 'Legendary Hero',  unlocked: stats?.rarity === 'Legendary' },
        { icon: '🛒', label: 'Shopaholic',      unlocked: (user?.totalSpent || 0) >= 1000 },
    ];

    const tabs = ['overview', 'hero', 'achievements'];

    return (
        <div className="h-screen w-full max-w-2xl mx-auto px-4 py-6 pb-16">

            {/* ── Back button ── */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => navigate('/game')}
                className="flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-8 group"
            >
                <i className="fas fa-arrow-left group-hover:-translate-x-1 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest">Back to Game</span>
            </motion.button>

            {/* ── HERO BANNER ── */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-[2.5rem] overflow-hidden mb-6
                    border border-white/10 bg-gradient-to-br from-gray-950 via-black to-gray-950"
            >
                {/* Background glow based on rank */}
                <div className="absolute inset-0 opacity-30"
                     style={{ background: `radial-gradient(ellipse at 30% 30%, ${rank.color}40, transparent 60%)` }} />

                <div className="relative p-6 flex items-center gap-5">
                    {/* Avatar */}
                    <div className="relative">
                        <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-purple-600 to-fuchsia-500
                            flex items-center justify-center text-3xl font-black text-white border-2 border-white/10
                            shadow-[0_0_30px_rgba(168,85,247,0.4)]">
                            {user?.username?.substring(0, 1)?.toUpperCase()}
                        </div>
                        {/* Rank badge */}
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-black border border-white/20
                            flex items-center justify-center text-base shadow-lg">
                            {rank.icon}
                        </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                            <h1 className="text-2xl font-black text-white truncate tracking-tight">
                                {user?.username}
                            </h1>
                            <button
                                onClick={() => setShowEditModal(true)}
                                className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center
                                    text-white/30 hover:text-white hover:bg-white/10 transition-all text-[10px]"
                            >
                                <i className="fas fa-pen" />
                            </button>
                        </div>
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-2"
                             style={{ color: rank.color }}>
                            {rank.icon} {rank.name}
                        </div>

                        {/* Rank progress */}
                        {nextRank && (
                            <div className="w-full">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-[9px] text-white/20 uppercase font-black">
                                        {balance.toLocaleString()} / {nextRank.min.toLocaleString()}
                                    </span>
                                    <span className="text-[9px] font-black" style={{ color: nextRank.color }}>
                                        → {nextRank.name}
                                    </span>
                                </div>
                                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${rankProgress}%` }}
                                        transition={{ duration: 1, delay: 0.3 }}
                                        className="h-full rounded-full"
                                        style={{ background: `linear-gradient(90deg, ${rank.color}, ${nextRank.color})` }}
                                    />
                                </div>
                            </div>
                        )}

                        {!nextRank && (
                            <div className="text-[10px] text-yellow-400 font-black uppercase tracking-wider">
                                ✨ MAX RANK ACHIEVED
                            </div>
                        )}
                    </div>
                </div>

                {/* Join date tag */}
                <div className="px-6 pb-5">
                    <span className="text-[9px] text-white/20 font-black uppercase tracking-widest">
                        <i className="fas fa-calendar mr-1.5" />Joined {joinedAt}
                    </span>
                </div>
            </motion.div>

            {/* ── TABS ── */}
            <div className="flex gap-2 mb-6 bg-black/40 border border-white/8 rounded-2xl p-1.5">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all
                            ${activeTab === tab
                            ? 'bg-white text-black'
                            : 'text-white/30 hover:text-white/60'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* ── TAB CONTENT ── */}
            <AnimatePresence mode="wait">
                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <motion.div
                        key="overview"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                    >
                        {/* Balance card */}
                        <div className="relative bg-black/50 border border-cyan-500/20 rounded-3xl p-5 overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent" />
                            <div className="relative flex justify-between items-start">
                                <div>
                                    <p className="text-[10px] text-cyan-400/60 font-black uppercase tracking-widest mb-1">
                                        $FUIN Balance
                                    </p>
                                    <p className="text-4xl font-black text-white tabular-nums">
                                        {balance.toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-purple-400/60 font-black uppercase tracking-widest mb-1">
                                        $DFO Balance
                                    </p>
                                    <p className="text-2xl font-black text-purple-400 tabular-nums">
                                        {Number(user?.dfoBalance || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Stats grid */}
                        <div className="grid grid-cols-2 gap-3">
                            <StatCard
                                label="Penguins"
                                value={penguinCount}
                                icon="🐧"
                                color="#a855f7"
                                delay={0.05}
                            />
                            <StatCard
                                label="Quests Done"
                                value={questsDone}
                                icon="📜"
                                color="#22d3ee"
                                delay={0.1}
                            />
                            <StatCard
                                label="Active Hero"
                                value={activeName || 'None'}
                                icon="⚔️"
                                color="#f472b6"
                                delay={0.15}
                            />
                            <StatCard
                                label="Total Spent"
                                value={(user?.totalSpent || 0).toLocaleString()}
                                icon="💸"
                                color="#fbbf24"
                                delay={0.2}
                            />
                        </div>

                        {/* Rank ladder */}
                        <div className="bg-black/50 border border-white/8 rounded-3xl p-5">
                            <h3 className="text-[11px] text-white/30 font-black uppercase tracking-widest mb-4">
                                Rank Ladder
                            </h3>
                            <div className="space-y-2">
                                {RANKS.map((r, i) => {
                                    const isCurrent = r.name === rank.name;
                                    const isUnlocked = balance >= r.min;
                                    return (
                                        <div key={r.name}
                                             className={`flex items-center gap-3 py-2 px-3 rounded-xl transition-all
                                                ${isCurrent ? 'bg-white/8 border border-white/10' : ''}`}
                                        >
                                            <span className={`text-lg ${!isUnlocked && 'grayscale opacity-30'}`}>
                                                {r.icon}
                                            </span>
                                            <span className={`text-sm font-black flex-1 ${isCurrent ? 'text-white' : isUnlocked ? 'text-white/60' : 'text-white/20'}`}>
                                                {r.name}
                                            </span>
                                            <span className="text-[10px] font-black"
                                                  style={{ color: isUnlocked ? r.color : '#ffffff20' }}>
                                                {r.min.toLocaleString()}
                                            </span>
                                            {isCurrent && (
                                                <span className="text-[9px] bg-white text-black font-black px-2 py-0.5 rounded-full uppercase">
                                                    You
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* HERO TAB */}
                {activeTab === 'hero' && (
                    <motion.div
                        key="hero"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        {activeDna ? (
                            <div className="bg-black/50 border border-white/8 rounded-3xl overflow-hidden">
                                {/* 3D Viewer */}
                                <div className="relative border-b border-white/8">
                                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
                                </div>

                                {/* Hero info */}
                                <div className="p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h2 className="text-2xl font-black text-white italic tracking-tighter">
                                                {activeName}
                                            </h2>
                                            <p className={`text-[11px] font-black uppercase tracking-widest
                                                ${stats?.rarity === 'Legendary' ? 'text-yellow-400' : 'text-purple-400'}`}>
                                                {stats?.rarity} Hero
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] text-white/30 uppercase font-black">Value</p>
                                            <p className="text-green-400 font-black text-lg">
                                                {stats?.price?.toLocaleString()} $FUIN
                                            </p>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { label: 'Tap Power', value: `+${stats?.tapValue}`, color: 'text-cyan-400' },
                                            { label: 'Passive/s', value: `${stats?.passiveYield}/s`, color: 'text-green-400' },
                                            { label: 'Crit Chance', value: `${((stats?.critChance || 0) * 100).toFixed(0)}%`, color: 'text-yellow-400' },
                                            { label: 'Crit Multi', value: `×${stats?.critMultiplier}`, color: 'text-orange-400' },
                                            { label: 'DFO Rate', value: stats?.dfoRate, color: 'text-purple-400' },
                                        ].map(s => (
                                            <div key={s.label}
                                                 className="bg-white/5 rounded-2xl p-3 flex justify-between items-center">
                                                <span className="text-[10px] text-white/30 font-black uppercase">{s.label}</span>
                                                <span className={`text-sm font-black ${s.color}`}>{s.value}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => navigate('/penguin')}
                                        className="w-full mt-4 py-3 bg-white/5 border border-white/10 rounded-2xl
                                            text-white/50 font-black text-xs uppercase tracking-widest
                                            hover:bg-white/10 hover:text-white transition-all"
                                    >
                                        <i className="fas fa-exchange-alt mr-2" /> Change Hero
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-20 gap-4"
                            >
                                <div className="text-6xl opacity-20">🐧</div>
                                <p className="text-white/20 font-black uppercase text-sm tracking-widest">No active hero</p>
                                <button
                                    onClick={() => navigate('/penguin')}
                                    className="px-8 py-3 bg-cyan-500 text-black font-black rounded-2xl uppercase text-xs tracking-widest hover:bg-cyan-400 transition-colors"
                                >
                                    Select Hero
                                </button>
                            </motion.div>
                        )}
                    </motion.div>
                )}

                {/* ACHIEVEMENTS TAB */}
                {activeTab === 'achievements' && (
                    <motion.div
                        key="achievements"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <div className="bg-black/50 border border-white/8 rounded-3xl p-5">
                            <div className="flex justify-between items-center mb-5">
                                <h3 className="text-[11px] text-white/30 font-black uppercase tracking-widest">
                                    Achievements
                                </h3>
                                <span className="text-[10px] text-yellow-400 font-black">
                                    {achievements.filter(a => a.unlocked).length} / {achievements.length}
                                </span>
                            </div>

                            {/* Progress */}
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-6">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(achievements.filter(a => a.unlocked).length / achievements.length) * 100}%` }}
                                    transition={{ duration: 1 }}
                                    className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full"
                                />
                            </div>

                            <div className="grid grid-cols-4 gap-3">
                                {achievements.map((a, i) => (
                                    <AchievementBadge
                                        key={a.label}
                                        icon={a.icon}
                                        label={a.label}
                                        unlocked={a.unlocked}
                                        delay={i * 0.05}
                                    />
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── EDIT MODAL ── */}
            <AnimatePresence>
                {showEditModal && (
                    <EditUsernameModal
                        currentName={user?.username}
                        onClose={() => setShowEditModal(false)}
                        onSave={(name) => {
                            // dispatch(updateUsername(name)) — підключи свій thunk
                            console.log('save username:', name);
                            setShowEditModal(false);
                        }}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};