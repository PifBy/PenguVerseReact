import React, {useState} from 'react';
import { motion , AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from "react-redux";
import { completeQuest} from "../redux/features/game/questSlice";
import {toast} from "react-toastify";

import {Loader} from "./Loader";

import axios from "../utils/axios";
import {setBalance} from "../redux/features/game/gameSlice";
import {Helmet} from "react-helmet-async";

const QuestItem = ({ title, reward, completed, icon, onAction, timer, type }) => {
    const { user, isLoading: isUserLoading } = useSelector((state) => state.auth);
    if (isUserLoading || !user) {
        return <Loader />;
    }

    const isTimerActive = type === 'timer' && completed;

    return (
        <div className={`p-4 rounded-2xl border transition-all hover:bg-white/10 flex items-center justify-between 
            ${isTimerActive ? 'border-yellow-500/30 bg-yellow-500/5' :
            completed ? 'border-green-500/30 bg-green-500/5' :
                'border-white/10 bg-white/5'}`}
        >
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center 
                    ${isTimerActive ? 'bg-yellow-500/20 text-yellow-400' :
                    completed ? 'bg-green-500/20 text-green-400' :
                        'bg-cyan-500/20 text-cyan-400'}`}
                >
                    <i className={`fas ${isTimerActive ? 'fa-clock-rotate-left' : (completed ? 'fa-check' : icon)}`}></i>
                </div>
                <div>
                    <h4 className="font-bold text-white text-lg">{title}</h4>
                    <p className={`${isTimerActive ? 'text-yellow-400' : 'text-cyan-400'} font-black italic`}>
                        +{reward} $FUIN
                    </p>
                </div>
            </div>

            <button
                onClick={onAction}
                disabled={completed}
                className={`px-6 py-2 rounded-full font-black uppercase text-sm transition-all min-w-[100px]
                    ${isTimerActive ? 'bg-yellow-600/20 text-yellow-500 border border-yellow-500/50 cursor-default' :
                    completed ? 'bg-gray-800 text-gray-500 cursor-default' :
                        'bg-cyan-500 text-black hover:bg-cyan-400'}`}
            >
                {isTimerActive ? timer : (completed ? 'Done' : 'Go')}
            </button>
        </div>
    );
};

export const QuestsButton = ({}) => {
    const [isOpen, setIsOpen] = useState(false)
    const dispatch = useDispatch();
    const { quests } = useSelector((state) => state.quests);

    // const isDailyAvailable = (lastClaimed) => {
    //     if (!lastClaimed) return true;
    //
    //     const lastDate = new Date(lastClaimed).toDateString();
    //     const currentDate = new Date().toDateString();
    //     return lastDate !== currentDate;
    // };

    const checkStatus = (q) => {
        if (q.type === 'timer') {
            if (!q.lastClaimed) return false;
            const msPassed = Date.now() - new Date(q.lastClaimed).getTime();
            return msPassed < (24 * 60 * 60 * 1000);
        }
        return q.isCompleted;
    };

    const completedCount = quests.filter(q => checkStatus(q)).length;
    const progressLine = (completedCount / quests.length) * 100;

    const handleClick = async (id, reward, isCompleted) => {
        if (isCompleted) return;

        try {
            const { data } = await axios.post('/quests/complete', { questId: id, reward });

            if (data) {
                dispatch(setBalance(data.fuinBalance));
                dispatch(completeQuest(id));
                toast.success("Successfully completed quest");
            }
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Error");
        }
    };

    const handleClose = () => {
        setIsOpen(false);
    }

    const formatTime = (ms) => {
        if (ms <= 0) return "";
        return new Date(ms).toISOString().slice(11, 19);
    };

    const [timeLeft, setTimeLeft] = React.useState("");

    React.useEffect(() => {
        const lastClaimed = quests.find(q => q.id === 'daily')?.lastClaimed;
        if (!lastClaimed) return;

        const nextAvailable = new Date(lastClaimed).getTime() + 24 * 60 * 60 * 1000;

        const timer = setInterval(() => {
            const diff = nextAvailable - Date.now();

            if (diff <= 0) {
                setTimeLeft("");
                clearInterval(timer);
            } else {
                setTimeLeft(formatTime(diff));
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [quests]);

    return (
        <>
            <div className="w-full max-w-[340px] outline-none select-none touch-none">
                <motion.div
                    onClick={() => setIsOpen(true)}
                    whileHover={{ scale: 1.02, filter: "brightness(1.05)" }}
                    whileTap={{ scale: 0.98 }}
                    className="relative group cursor-pointer overflow-hidden rounded-3xl"
                >
                    <div className="absolute -inset-0.5 bg-cyan-300 opacity-10 group-hover:opacity-100 blur transition duration-500"></div>

                    <div className="relative flex flex-col items-center p-4 bg-black/60 backdrop-blur-xl border border-cyan-400/50 rounded-3xl shadow-2xl">
                        <div className="flex items-center gap-4 mb-2">
                            <i className="fas fa-scroll text-3xl text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"></i>
                            <span className="text-3xl font-black text-white italic uppercase tracking-widest">
                                Quests
                            </span>
                        </div>

                        <div className="w-48 h-2 bg-gray-900/80 rounded-full border border-cyan-900 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progressLine}%` }}
                                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-300 shadow-[0_0_10px_#22d3ee]"
                            />
                        </div>
                    </div>
                </motion.div>
            </div>
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleClose}
                            className="fixed inset-0 bg-black/40 backdrop-blur-md z-[150]"
                        />

                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed bottom-0 left-0 right-0 h-[85vh]
                            bg-gradient-to-b from-gray-900 via-black to-black border-t-2 border-cyan-400/50
                            rounded-t-[3rem] z-[210] shadow-[0_-10px_40px_rgba(34,211,238,0.3)] p-8"
                            drag="y"
                            dragConstraints={{ top: 0, bottom: 0 }}
                            dragElastic={0.2}
                            onDragEnd={(e, info) => {
                                if (info.offset.y > 100) handleClose()
                            }}

                        >
                            <div
                                onClick={handleClose}
                                className="w-16 h-1.5 bg-gray-700 rounded-full mx-auto mb-8 cursor-pointer hover:bg-cyan-400 transition-colors"
                            />

                            <div className="flex justify-between items-center mb-10">
                                <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">
                                    <span className="text-cyan-400">Quests</span>
                                </h2>
                            </div>

                            <div className="space-y-4 overflow-y-auto h-[calc(100%-120px)] pr-2 custom-scrollbar">
                                {quests.map((q) => (
                                    <QuestItem
                                        key={q.id}
                                        title={q.title}
                                        reward={q.reward}
                                        icon={q.icon}
                                        type={q.type}
                                        completed={checkStatus(q)}
                                        onAction={() => handleClick(q.id, q.reward, checkStatus(q))}
                                        timer={q.type === 'timer' ? timeLeft : null}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};