import {useNavigate} from "react-router-dom";
import {useDispatch, useSelector} from "react-redux";
import React, {useEffect, useRef, useState} from "react";
import {updateAvatar, updateUser} from "../redux/features/auth/authSlice";
import {AnimatePresence, motion} from "framer-motion";
import axios from "../utils/axios";
import {toast} from "react-toastify";
import PenguinAssembler from "../components/PenguinAssembler";
import {Helmet} from "react-helmet-async";

const RANKS = [
    { name: 'Ice Hatchling',   min: 0,       color: '#94a3b8', icon: '🥚' },
    { name: 'Frost Chick',     min: 10000,    color: '#67e8f9', icon: '🐣' },
    { name: 'Snow Surfer',     min: 100000,   color: '#22d3ee', icon: '🏄' },
    { name: 'Arctic Warrior',  min: 500000,   color: '#a78bfa', icon: '⚔️'  },
    { name: 'Blizzard Lord',   min: 2000000,  color: '#f472b6', icon: '🌪️' },
    { name: 'Penguin God',     min: 10000000, color: '#fbbf24', icon: '👑' },
    { name: 'Champion Universe', min: 100000000, color: 'pink', icon: '🌌' },
];

const EMOJIS = ['🐧','🐼','🦊','🐻','🐯','🦁','🐸','🐙','👾','🤖','👻','💀','🔥','⚡','💎','🌙']

export const getRank = (balance) => {
    let currentRank = RANKS[0];
    for (const r of RANKS) {
        if (balance >= r.min) {
            currentRank = r;
        }
    }
    return currentRank;
}

export const getNextRank = (balance) => {
    for (let i = RANKS.length - 1; i >= 0; i--) {
        if (balance >= RANKS[i].min) {
            return RANKS[i + 1] || null;
        }
    }
    return null;
}

const getAccountAge = (createdAt) => {
    if (!createdAt) return 'Newborn';
    const diffInMs = new Date() - new Date(createdAt);
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays < 1) return 'Joined Today';
    if (diffInDays >= 365) {
        const years = (diffInDays / 365).toFixed(1);
        return `${years} Years`;
    }
    return `${diffInDays} Days`;
}

const EditField = ({ label, value, icon, onEdit }) => (
    <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all group gap-2">
        <div className="flex items-center min-w-0">
            <button className="w-8 h-8 rounded-xl bg-cyan-500/10 border shrink-0
            border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform mr-2">
                <i className={`fas ${icon} text-xs`} />
            </button>
            <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black uppercase text-white/30 tracking-widest truncate">{label}</span>
                <span className="text-sm font-bold text-white/90 truncate">{value || `Change ${label}`}</span>
            </div>
        </div>
        <button
            onClick={onEdit}
            className="w-8 h-8 rounded-xl bg-cyan-500/10 border shrink-0
            border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <i className={'fa fa-pen text-xs'} />
        </button>
    </div>
);

const EditModal = ({ title, field, currentValue, onClose, onSave }) => {
    const [newValue, setNewValue] = useState(currentValue || '');
    const [status, setStatus] = useState('idle');

    useEffect(() => {
        if (!newValue || !newValue.trim()) {
            setStatus('idle');
            return
        }

        if (newValue === currentValue) {
            setStatus('own');
            return;
        }

        if (field === 'password') {
            setStatus('idle');
            return;
        }

        setStatus('checking');

        const timeoutId = setTimeout(async() => {
            try {
                const { data } = await axios.get(`/auth/check-availability?${field}=${newValue}`);

                setStatus(data.available ? 'available' : 'taken');
            } catch (error) {
                setStatus('idle');
            }
        }, 1000)

        return () => clearTimeout(timeoutId);
    }, [newValue, currentValue, field]);

    const mouseDownTarget = useRef(null);
    const modalOverlayMouseDown = (e) => {
        mouseDownTarget.current = e.target;
    }

    const closeModal = (e) => {
        if (e.target === e.currentTarget && mouseDownTarget.current === e.currentTarget) {
            onClose();
        }
    }

    const modalFocus = (e) => e.target.select();

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onMouseDown={modalOverlayMouseDown}
            onClick={closeModal}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="bg-gray-950 border border-white/10 rounded-3xl p-8 w-full max-w-sm"
            >
                <h3 className="text-white font-black text-xl uppercase tracking-tight mb-6">Edit {title.toLowerCase()}</h3>
                <p className="text-white/40 text-[10px] uppercase tracking-widest mb-6">
                    Editing your profile details
                </p>

                <div className="relative">
                    <input
                        value={newValue}
                        onChange={e => setNewValue(e.target.value)}
                        onFocus={modalFocus}
                        className={`w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4
                            text-white font-black focus:outline-none focus:border-cyan-400/50 mb-4 transition-all ${
                            status === 'taken' ? 'border-red-500/50' :
                                status === 'available' ? 'border-green-500/50' : 'border-white/10'
                        }`}
                        maxLength={title === "Email" ? undefined : 20}
                        placeholder={`Enter new ${title.toLowerCase()}`}
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') onSave(newValue);
                            if (e.key === 'Escape') onClose();
                        }}
                    />
                    <div className="absolute select-none top-2/3 left-4 -translate-y-1/2 text-[10px] font-bold uppercase tracking-tighter">
                        {status === 'checking' && <span className="text-cyan-400 animate-pulse">Checking...</span>}
                        {status === 'taken' && <span className="text-red-500">Already taken!</span>}
                        {status === 'available' && <span className="text-green-500">Looks good!</span>}
                        {status === 'own' && <span className="text-yellow-500">Your current {title.toLowerCase()}</span>}
                    </div>
                </div>

                <div className="flex gap-3">
                    <button onClick={onClose}
                            className="flex-1 py-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 font-black text-sm uppercase">
                        Cancel
                    </button>
                    <button
                        onClick={() => onSave(newValue)}
                        disabled={status === 'taken' || status === 'checking' || newValue === currentValue || !newValue.trim()}
                        className={`flex-1 py-3 rounded-2xl font-black text-sm uppercase transition-all ${
                            status === 'taken' || status === 'checking' || status === 'own' || newValue === currentValue
                                ? 'bg-white/5 text-white/20 cursor-not-allowed'
                                : 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20'
                        }`}
                    >
                        Save
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
};

const getPassStrength = (password) => {
    if (!password) return {score: 0, label: '', color: ''}
    let score = 0;
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (score <= 1) return { score, label: 'Weak', color: '#ef4444' };
    if (score <= 2) return { score, label: 'Fair', color: '#f97316' };
    if (score <= 3) return { score, label: 'Good', color: '#eab308' };
    if (score <= 4) return { score, label: 'Strong', color: '#22c55e' };
    return { score, label: 'Unbreakable', color: '#06b6d4' };
}

const PasswordModal = ({ onClose, onSave }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const strength = getPassStrength(newPassword);
    const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;
    const passwordsMismatch = newPassword && confirmPassword && newPassword !== confirmPassword;
    const canSave = currentPassword.trim() && newPassword.trim() && passwordsMatch;

    const mouseDownTarget = useRef(null);
    const modalOverlayMouseDown = (e) => {
        mouseDownTarget.current = e.target;
    }

    const closeModal = (e) => {
        if (e.target === e.currentTarget && mouseDownTarget.current === e.currentTarget) {
            onClose();
        }
    }

    const inputClass = (hasError, hasSuccess) => [
        'w-full bg-white/5 border rounded-2xl px-4 py-3 pr-12',
        'text-white font-bold focus:outline-none transition-all',
        hasError ? 'border-red-500/50 focus:border-red-500/70' :
            hasSuccess ? 'border-green-500/50 focus:border-green-500/70' :
                'border-white/10 focus:border-cyan-400/50'
    ].join(' ');

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onMouseDown={modalOverlayMouseDown}
            onClick={closeModal}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="bg-gray-950 border border-white/10 rounded-3xl p-8 w-full max-w-sm"
            >
                <h3 className="text-white font-black text-xl uppercase tracking-tight mb-1">Change Password</h3>
                <p className="text-white/30 text-[10px] uppercase tracking-widest mb-6">Update your security credentials</p>

                <div className="flex flex-col gap-3">
                    <div>
                        <span className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-1.5 block">Current Password</span>
                        <div className="relative">
                            <input
                                type={showCurrent ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={e => setCurrentPassword(e.target.value)}
                                className={inputClass(false, currentPassword.length > 0)}
                                placeholder="Enter current password"
                                autoFocus
                                onKeyDown={e => e.key === 'Escape' && onClose()}
                            />
                            <button onClick={() => setShowCurrent(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                                <i className={`fas ${showCurrent ? 'fa-eye-slash' : 'fa-eye'} text-xs`} />
                            </button>
                        </div>
                    </div>

                    <div>
                        <span className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-1.5 block">New Password</span>
                        <div className="relative">
                            <input
                                type={showNew ? 'text' : 'password'}
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                className={inputClass(false, false)}
                                placeholder="Enter new password"
                                onKeyDown={e => e.key === 'Escape' && onClose()}
                            />
                            <button onClick={() => setShowNew(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                                <i className={`fas ${showNew ? 'fa-eye-slash' : 'fa-eye'} text-xs`} />
                            </button>
                        </div>
                        {newPassword && (
                            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
                                <div className="flex gap-1 mb-1">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                                             style={{ backgroundColor: i <= strength.score ? strength.color : 'rgba(255,255,255,0.08)' }} />
                                    ))}
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: strength.color }}>
                                    {strength.label}
                                </span>
                            </motion.div>
                        )}
                    </div>

                    <div>
                        <span className="text-[10px] font-black uppercase text-white/30 tracking-widest mb-1.5 block">Confirm Password</span>
                        <div className="relative">
                            <input
                                type={showConfirm ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                className={inputClass(passwordsMismatch, passwordsMatch)}
                                placeholder="Repeat new password"
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && canSave) onSave(currentPassword, newPassword);
                                    if (e.key === 'Escape') onClose();
                                }}
                            />
                            <button onClick={() => setShowConfirm(v => !v)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                                <i className={`fas ${showConfirm ? 'fa-eye-slash' : 'fa-eye'} text-xs`} />
                            </button>
                        </div>
                        {passwordsMismatch && (
                            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                      className="text-[10px] font-black uppercase text-red-500 tracking-tighter mt-1 ml-1">
                                Passwords do not match
                            </motion.p>
                        )}
                        {passwordsMatch && (
                            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                      className="text-[10px] font-black uppercase text-green-500 tracking-tighter mt-1 ml-1">
                                Passwords match ✓
                            </motion.p>
                        )}
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose}
                            className="flex-1 py-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 font-black text-sm uppercase">
                        Cancel
                    </button>
                    <button
                        onClick={() => onSave(currentPassword, newPassword)}
                        disabled={!canSave}
                        className={`flex-1 py-3 rounded-2xl font-black text-sm uppercase transition-all ${
                            canSave ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'bg-white/5 text-white/20 cursor-not-allowed'
                        }`}
                    >
                        Save
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

const AvatarPicker = ({ onClose }) => {
    const dispatch = useDispatch()
    const [tab, setTab] = useState('emoji')

    const { user } = useSelector(state => state.auth)
    const inventory = useSelector(state => state.auth.user?.inventory ?? [])

    const handleSelect = async (avatar, type) => {
        await dispatch(updateAvatar({ avatar, type })).unwrap()
        onClose()
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-md bg-gray-950 border border-white/10 rounded-3xl p-6"
            >
                <div className="w-10 h-1 bg-white/10 rounded-full mx-auto mb-6" />
                <h2 className="text-white font-black text-xl uppercase text-center mb-4">Choose Avatar</h2>

                <div className="flex gap-2 mb-4 bg-white/5 p-1 rounded-2xl">
                    {['emoji', 'penguin'].map(t => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`flex-1 py-2 rounded-xl font-black uppercase text-sm transition-all
                                ${tab === t ? 'bg-white text-black' : 'text-white/40'}`}
                        >
                            {t === 'emoji' ? '😎 Emoji' : '🐧 My Penguins'}
                        </button>
                    ))}
                </div>

                {tab === 'emoji' && (
                    <div className="grid grid-cols-6 gap-3">
                        {EMOJIS.map(emoji => (
                            <button
                                key={emoji}
                                onClick={() => handleSelect(emoji, 'emoji')}
                                className={`text-3xl p-2 rounded-2xl transition-all hover:bg-white/10 active:scale-90
                                    ${user.avatar === emoji ? 'bg-white/20 ring-2 ring-white/40' : ''}`}
                            >
                                {emoji}
                            </button>
                        ))}
                    </div>
                )}

                {tab === 'penguin' && (
                    <div className="grid grid-cols-3 gap-3 h-64 overflow-y-auto custom-scrollbar">
                        {inventory.length === 0 && (
                            <p className="col-span-3 text-center text-white/20 font-black uppercase py-8">
                                No penguins in inventory
                            </p>
                        )}
                        {inventory.map(penguin => (
                            <button
                                key={penguin._id}
                                onClick={() => handleSelect(penguin._id, 'penguin')}
                                className={`relative rounded-2xl bg-white/5 border border-white/10 
                                    hover:border-white/30 transition-all overflow-hidden h-32 mt-2
                                    ${user.avatar === penguin._id ? 'ring-2 ring-white/40' : ''}`}
                            >
                                <div className="scale-[0.8] origin-center absolute inset-0 flex items-center justify-center">
                                    <PenguinAssembler dna={penguin?.dna} />
                                </div>
                            </button>
                        ))}
                    </div>
                )}
                <div className="flex gap-3 mt-4">
                    <button
                        onClick={() => handleSelect(null, 'emoji')}
                        className="flex-1 py-3 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-2xl font-black text-sm uppercase transition-all"
                    >
                        CLEAR
                    </button>

                    <button
                        onClick={onClose}
                        className="flex-1 py-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 font-black text-sm uppercase hover:bg-white/10 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}

const StatCard = ({ label, value, icon, color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, type: 'spring', stiffness: 120 }}
        className="relative group bg-black/50 border border-white/5 rounded-2xl p-4
            hover:border-white/20 transition-all select-none overflow-hidden"
    >
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
             style={{ background: `radial-gradient(circle at 50% 0%, ${color}15, transparent 70%)` }} />
        <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{icon}</span>
            <span className="text-[10px] text-white/30 uppercase tracking-widest font-black truncate">{label}</span>
        </div>
        <div className="text-xl font-black truncate" style={{ color }}>{value}</div>
    </motion.div>
);

export const ProfilePage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);

    const { clicks: balance } = useSelector((state) => state.game);

    const currentRank = getRank(balance);
    const nextRank = getNextRank(balance);
    const progress = nextRank
        ? ((balance - currentRank.min) / (nextRank.min - currentRank.min)) * 100
        : 100;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalConfig, setModalConfig] = useState({label: '', field: '', value: ''});

    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    const [showAvatarPicker, setShowAvatarPicker] = useState(false)

    const openEdit = (label, field, value) => {
        setModalConfig({ label, field, value});
        setIsModalOpen(true);
    }

    const handleSave = async (newValue) => {
        const result = await dispatch(updateUser({ [modalConfig.field]: newValue }));

        if (updateUser.fulfilled.match(result)) {
            toast.success("Security updated successfully!");
            setIsModalOpen(false);
            return { success: true };
        } else {
            const error = result.payload?.message || "Failed to update password";
            toast.error(error);
            return { success: false, error };
        }
    };

    const handlePassSave = async (currentPassword, newPassword) => {
        const result = await dispatch(updateUser({ currentPassword, password: newPassword }));
        if (updateUser.fulfilled.match(result)) {
            toast.success("Security updated successfully!");
            setIsPasswordModalOpen(false);
            return { success: true };
        } else {
            const error = result.payload?.message || "Failed to update password";
            toast.error(error);
            return { success: false, error };
        }
    }

    const penguinCount = user?.inventory?.length || 0;
    const questsDone = user?.completedQuests?.length || 0;
    const activeName = user?.activePenguin?.name;
    const totalMarketTrade = `${((user?.totalEarned || 0) - (user?.totalSpent || 0)).toLocaleString()} $FUIN`

    return (
        <div className="h-screen overflow-y-auto custom-scrollbar w-full flex flex-col items-center bg-[#050505] relative overflow-x-hidden pt-5 pb-10 px-4 md:px-8">
            <Helmet>
                <title>Профіль | PenguVerse</title>
            </Helmet>
            <AnimatePresence>
                {isModalOpen && (
                    <EditModal
                        title={modalConfig.label}
                        field={modalConfig.field}
                        currentValue={modalConfig.value}
                        onClose={() => setIsModalOpen(false)}
                        onSave={handleSave}
                    />
                )}

                {isPasswordModalOpen && (
                    <PasswordModal
                        onClose={() => setIsPasswordModalOpen(false)}
                        onSave={handlePassSave}
                    />
                )}

                {showAvatarPicker && (
                    <AvatarPicker onClose={() => setShowAvatarPicker(false)} />
                )}
            </AnimatePresence>
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 pointer-events-none" style={{ backgroundColor: currentRank.color }} />

            <div className="w-full max-w-7xl flex justify-start mb-5">
                <motion.button
                    whileHover={{ x: -5 }}
                    onClick={() => navigate('/game')}
                    className="flex items-center gap-3 text-white/40 hover:text-white transition-colors group z-10"
                >
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                        <i className="fas fa-arrow-left text-xs" />
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-[0.2em]">Back to Universe</span>
                </motion.button>
            </div>

            {/* Головна двокомпонентна адаптивна сітка */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full max-w-7xl items-start">

                {/* ЛІВА КАРТКА: Дані профілю */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative rounded-[2.5rem] w-full border border-white/10 bg-black/40 backdrop-blur-2xl shadow-2xl p-6 md:p-8 z-10"
                >
                    {/* НАДІЙНА ШАПКА: Поділ на логічні флекс-зони, що унеможливлюють накладання на 1280px */}
                    <div className="flex flex-col md:flex-row lg:flex-col xl:flex-row items-center xl:items-start gap-6 md:gap-8 lg:gap-6 xl:gap-8">

                        {/* ЗОНА 1: Аватар та статус рангу */}
                        <div className="flex flex-col items-center shrink-0 gap-3">
                            <div className="relative">
                                <button
                                    onClick={() => setShowAvatarPicker(true)}
                                    className="w-32 h-32 rounded-[2rem] bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center border-2 border-white/10 shadow-2xl overflow-hidden relative group cursor-pointer"
                                >
                                    {user?.avatarType === 'penguin' ? (
                                        <div className="scale-[0.8] origin-center absolute inset-0 flex items-center justify-center">
                                            <PenguinAssembler dna={user?.inventory?.find(p => p._id === user.avatar)?.dna || ''} />
                                        </div>
                                    ) : user?.avatar ? (
                                        <span className="text-5xl group-hover:scale-110 transition-transform duration-500">
                                            {user.avatar}
                                        </span>
                                    ) : (
                                        <span className="text-5xl font-black italic tracking-tighter text-white group-hover:scale-110 transition-transform duration-500">
                                            {user?.username?.substring(0, 1)}
                                        </span>
                                    )}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <i className="fas fa-pen text-white text-lg" />
                                    </div>
                                </button>
                                <div
                                    className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-[#0a0a0a] border border-white/10 flex items-center justify-center text-xl shadow-xl z-20"
                                    style={{ boxShadow: `0 0 20px ${currentRank.color}40` }}
                                >
                                    {currentRank.icon}
                                </div>
                            </div>

                            {/* Статус рангу закріплений суворо під аватаром */}
                            <div
                                className="inline-block text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full bg-white/5 border border-white/5 whitespace-nowrap"
                                style={{ color: currentRank.color }}
                            >
                                {currentRank.icon} {currentRank.name}
                            </div>
                        </div>

                        {/* ЗОНА 2: Ім'я та Створення акаунту (ідуть послідовно 1 за 1) */}
                        <div className="flex-1 w-full flex flex-col items-center md:items-start lg:items-center xl:items-start gap-4 min-w-0">
                            <div className="text-center md:text-left lg:text-center xl:text-left w-full">
                                <h1 className="text-3xl font-black text-white italic tracking-tight break-all">
                                    {user?.username}
                                </h1>
                            </div>

                            {/* Картка віку акаунту — слідує одразу за ім'ям */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex select-none items-center gap-4 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-xl shadow-lg group hover:border-yellow-500/30 transition-all w-full max-w-[240px] md:max-w-none lg:max-w-[240px] xl:max-w-none"
                            >
                                <div className="flex flex-col text-left leading-none">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">
                                        Account Age
                                    </span>
                                    <span className="text-base font-black text-yellow-400 group-hover:scale-105 transition-transform">
                                        {getAccountAge(user?.createdAt)}
                                    </span>
                                </div>
                                <div className="text-xl ml-auto grayscale group-hover:grayscale-0 transition-all">
                                    ⏳
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    {/* ЗОНА 3: Зміна інформації перенесена стабільно вниз під усю шапку */}
                    <div className="grid grid-cols-1 gap-3 mt-8 mb-6">
                        <EditField label="Username" value={user?.username} icon="fa-user"
                                   onEdit={() => openEdit('Username', 'username', user?.username)}
                        />
                        <EditField label="Email Address" value={user?.email} icon="fa-envelope"
                                   onEdit={() => openEdit('Email', 'email', user?.email)}
                        />
                        <EditField label="Security" value="••••••••" icon="fa-lock"
                                   onEdit={() => setIsPasswordModalOpen(true)}
                        />
                    </div>

                    {/* Шкала еволюції прогресу */}
                    {nextRank && (
                        <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-4 md:p-5 relative overflow-hidden">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 mb-4">
                                <div className="flex flex-col text-left">
                                    <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">Experience</span>
                                    <span className="text-base font-black text-white tabular-nums">
                                        {balance.toLocaleString()}
                                        <span className="text-white/20 text-xs ml-1.5">/ {nextRank.min.toLocaleString()}</span>
                                    </span>
                                </div>
                                <div className="flex flex-col items-start sm:items-end">
                                    <span className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">Next Goal</span>
                                    <span className="text-xs font-black uppercase italic" style={{ color: nextRank.color }}>
                                        {nextRank.icon} {nextRank.name}
                                    </span>
                                </div>
                            </div>

                            <div className="relative h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 1.5, ease: "circOut" }}
                                    className="h-full rounded-full"
                                    style={{ background: `linear-gradient(90deg, ${currentRank.color}, ${nextRank.color})` }}
                                />
                            </div>
                            <div className="mt-2 text-center">
                                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                                    Evolution Progress: <span className="text-white">{progress.toFixed(1)}%</span>
                                </span>
                            </div>
                        </div>
                    )}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative rounded-[2.5rem] w-full border border-white/10 bg-black/40 backdrop-blur-2xl shadow-2xl p-6 md:p-8 z-10 max-h-[720px] flex flex-col"
                >
                    {/* Обгортка зі скролбаром для безпечного відображення великої кількості метрик */}
                    <div className="pr-1 flex-1 flex flex-col gap-4">

                        {/* Контейнер Балансу */}
                        <div className="relative bg-black/50 border border-cyan-500/20 rounded-3xl p-5 overflow-hidden shrink-0">
                            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent" />
                            <div className="relative flex flex-col sm:flex-row justify-between items-start gap-4">
                                <div className="text-left">
                                    <p className="text-[11px] text-cyan-400/60 font-black uppercase tracking-widest mb-1">
                                        $FUIN Balance
                                    </p>
                                    <p className="text-3xl md:text-4xl font-black text-white tabular-nums break-all">
                                        {balance.toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-left sm:text-right w-full sm:w-auto">
                                    <p className="text-[11px] text-purple-400/60 font-black uppercase tracking-widest mb-1">
                                        $DFO Balance
                                    </p>
                                    <p className="text-3xl md:text-4xl font-black text-purple-400 tabular-nums break-all">
                                        {Number(user?.dfoBalance || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Адаптивна сітка для карток Статистики */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                                label="Total Market Trade"
                                value={totalMarketTrade}
                                icon="💸"
                                color="#fbbf24"
                                delay={0.2}
                            />
                        </div>
                    </div>
                </motion.div>

            </div>

            <p className="mt-8 text-[9px] font-black text-white/10 uppercase tracking-[0.5em] z-10 text-center">
                PenguVerse System v2.6.4 • Arctic Protocol Secure
            </p>
        </div>
    )
}