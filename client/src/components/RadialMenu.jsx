import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const RadialMenu = () => {
    const navigate = useNavigate();
    const menuItems = [
        { id: 1, label: 'Shop', icon: 'fa-solid fa-cart-shopping', color: '#4e84dd', angle: 215, status: true },   // LeftTop
        { id: 2, label: 'Fusion', icon: 'fa-solid fa-flask', color: '#4e84dd', angle: 0, status: false }, // Right
        { id: 3, label: 'Inventory', icon: 'fa-solid fa-boxes-stacked', color: '#4e84dd', angle: 180, status: true }, // Left
        { id: 4, label: 'Casino', icon: 'fa-solid fa-dice', color: '#4e84dd', angle: 325, status: false },  // RightTop
        { id: 5, label: 'Marketplace', icon: 'fa-solid fa-store', color: '#4e84dd', angle: 145, status: false }, // RightBottom
        { id: 6, label: 'The Pole', icon: 'fa-solid fa-archway', color: '#4e84dd', angle: 35, status: false }, // LeftBottom
    ];

    const radius = 300;

    const handleNavigation = (item) => {
        if (item.label === 'Shop') navigate('/shop');
        if (item.label === 'Inventory') navigate('/penguin');
    };
    return (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
            {menuItems.map((item) => {
                const radian = (item.angle * Math.PI) / 180;
                const x = Math.cos(radian) * radius;
                const y = Math.sin(radian) * radius;

                const isActive = item.status;

                return (
                    <motion.button
                        key={item.id}
                        disabled={!isActive}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ x, y, opacity: 1, scale: 1 }}
                        transition={{ type: "spring", damping: 15 }}
                        whileHover={{ scale: 1.1, filter: "brightness(1.2)" }}
                        whileTap={{ scale: 0.9 }}
                        className={`absolute pointer-events-auto w-20 h-20 rounded-full
                                   bg-black/60 backdrop-blur-md border-2
                                   flex flex-col items-center justify-center text-2xl
                                   shadow-[0_0_20px_rgba(0,0,0,0.3)]
                                   transition-all duration-300
                                   ${!isActive ? 'opacity-40 grayscale cursor-not-allowed' : 'cursor-pointer'}`}
                        style={{
                            borderColor: isActive ? item.color : '#555',
                            boxShadow: isActive ? `0 0 15px ${item.color}44` : 'none'
                        }}
                        onClick={() => handleNavigation(item)}
                    >
                        <i className={isActive ? item.icon : 'fa-solid fa-lock'}
                           style={{ color: isActive ? item.color : '#888' }}>
                        </i>

                        <div className="absolute -bottom-7 text-[10px] font-black text-white
                                        uppercase tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]
                                        whitespace-nowrap">
                            {item.label}
                        </div>
                    </motion.button>
                );
            })}
        </div>
    );
};

export default RadialMenu;