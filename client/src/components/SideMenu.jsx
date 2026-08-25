import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {Loader} from "./Loader";

const SideMenu = () => {
    const navigate = useNavigate();
    const { user, loading } = useSelector(state => state.auth);
    const penguinCount = user?.inventory?.length || 0;

    const menuItems = [
        { id: 1, label: 'Shop', icon: 'fa-solid fa-cart-shopping', color: '#22d3ee', status: true, path: '/shop' },
        { id: 3, label: 'Inventory', icon: 'fa-solid fa-boxes-stacked', color: '#a855f7', status: true, path: '/penguin' },
        { id: 2, label: 'Fusion', icon: 'fa-solid fa-flask', color: '#4e84dd', status: false },
        { id: 4, label: 'Casino', icon: 'fa-solid fa-dice', color: '#4e84dd', status: false },
        { id: 5, label: 'Marketplace', icon: 'fa-solid fa-store', color: '#22d3ee', status: true, path: '/marketplace' },
        { id: 6, label: 'The Pole', icon: 'fa-solid fa-archway', color: '#4e84dd', status: false },
    ];

    if (loading || !user) return <Loader />;

    return (
        <div className="fixed left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-40 ">
            {menuItems.map((item, index) => {
                const isActive = item.status;
                const isInventory = item.id === 3;

                return (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 1, x: -100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        transition={{ delay: index * 0.1, type: 'spring', stiffness: 120 }}
                        className="group relative flex items-center"
                    >
                        <div className="absolute left-20 px-4 py-2 bg-black/80 backdrop-blur-md rounded-xl
                          text-white text-xs font-black uppercase tracking-widest
                          opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none
                          border border-white/10 whitespace-nowrap shadow-xl flex items-center gap-3">
                            {item.label}

                            {isInventory && penguinCount > 0 && (
                                <span className="text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-lg border border-purple-500/20">
                                {penguinCount}
                            </span>
                            )}
                        </div>

                        <button
                            disabled={!isActive}
                            onClick={() => isActive && navigate(item.path)}
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl
                                       backdrop-blur-xl border-2 transition-all duration-300
                                       ${isActive
                                ? 'bg-black/40 border-white/10 text-white hover:scale-110 active:scale-95'
                                : 'bg-black/70 border-white/10 text-gray-600'}`}
                            style={{
                                borderColor: isActive ? `${item.color}44` : '',
                                boxShadow: isActive ? `0 0 20px ${item.color}22` : ''
                            }}
                        >
                            <i className={isActive ? item.icon : 'fa-solid fa-lock'}></i>

                            {isInventory && penguinCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-600 rounded-full
                                   flex items-center justify-center text-[10px] font-bold
                                   border border-white/20 shadow-lg animate-pulse">
                                    {penguinCount}
                                </span>
                            )}
                        </button>
                    </motion.div>
                );
            })}
        </div>
    );
};

export default SideMenu;