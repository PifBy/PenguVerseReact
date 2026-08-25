import React, {useEffect, useRef, useState} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {AnimatePresence, easeInOut, motion, useAnimation} from "framer-motion";
import {addClick, syncClicks} from "../redux/features/game/gameSlice";

import penguinImg from '../assets/fuincoin.png';
import {toast} from "react-toastify";
import {calculatePenguinStats} from "../utils/penguinMath";
import {usePassiveIncome} from "../hooks/usePassiveIncome";

export const Tapper = () => {
    usePassiveIncome();
    const dispatch = useDispatch();
    const { unpushedClicks, lastPassiveTick } = useSelector(state => state.game);
    const status = useSelector((state) => state.auth.status);
    const { user } = useSelector(state => state.auth);

    const [localClicks, setLocalClicks] = useState([]);
    const controls = useAnimation();
    const unpushedRef = useRef(0);
    const toastShown = useRef(false);

    const stats = user?.activePenguin?.dna ? calculatePenguinStats(user?.activePenguin?.dna) : null;
    const tapPower = stats ? stats.tapValue : 1;
    const critChance = stats ? stats.critChance : 0;
    const critMultiplier = stats ? stats.critMultiplier : 1;

    useEffect(() => {
        unpushedRef.current = unpushedClicks;
    }, [unpushedClicks]);

    useEffect(() => {
        if (lastPassiveTick) {
            const passiveAnim = {
                id: lastPassiveTick.timestamp,
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                value: lastPassiveTick.value,
                type: 'passive'
            };

            setLocalClicks(prev => [...prev, passiveAnim]);
            setTimeout(() => {
                setLocalClicks(prev => prev.filter(c => c.id !== passiveAnim.id));
            }, 800);
        }
    }, [lastPassiveTick]);

    useEffect(() => {
        const forceSync = () => {
            const clicksToSend = unpushedRef.current;
            if (clicksToSend > 0) {
                unpushedRef.current = 0;
                dispatch(syncClicks(clicksToSend));
            }
        };

        const syncInterval = setInterval(forceSync, 6000);
        return () => {
            clearInterval(syncInterval);
        };
    }, [dispatch])

    useEffect(() => {
        if (status && !toastShown.current) {
            const timer = setTimeout(() => {
                toast(status);
                toastShown.current = true;
            }, 500);

            return () => clearTimeout(timer);
        }
    }, [status]);

    const handleClick = (e) => {
        const isCritical = Math.random() < critChance;
        const powerToApply = isCritical ? tapPower * critMultiplier : tapPower;

        dispatch(addClick(powerToApply))

        controls.start({
            scale: 0.92,
            transition: { duration: 0.05, ease: "easeOut" },
        }).then(() => {
            controls.start({
                scale: 1,
                transition: { type: "spring", stiffness: 400, damping: 10, boxShadow: easeInOut },
            });
        });

        const newClick = {
            id: Date.now(),
            x: e.clientX,
            y: e.clientY,
            value: powerToApply,
            isCritical: isCritical
        }

        setLocalClicks((prevClicks) => [...prevClicks, newClick]);

        setTimeout(() => {
            setLocalClicks((prevClicks) => prevClicks.filter((c) => c.id !== newClick.id));
        }, 800)
    }

    return (
        <div className="relative flex flex-col items-center justify-center p-4 select-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2
            -translate-y-1/2 w-[300px] h-[300px] bg-cyan-600/60 rounded-full blur-3xl pointer-events-none md:w-[200px] md:h-[200px]"></div>
            <motion.button
                animate={controls}
                onClick={handleClick}
                whileHover={{scale: 1.03}}
                className="relative group p-3 focus:outline-none rounded-full"
            >
                <div className="absolute -inset-1 bg-cyan-400 opacity-20
                group-hover:opacity-40 rounded-full blur-md transition duration-500"></div>

                    <div className="absolute inset-2 rounded-full bg-cyan-950/107 shadow-[inset_0_0_50px_rgba(34,211,238,0.2)]"></div>

                    <img
                        src={penguinImg}
                        alt="COIN"
                        className="w-64 h-64 rounded-full object-contain
                        filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]
                        drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]"
                        draggable="false"
                    />
            </motion.button>
            <AnimatePresence>
                {localClicks.map((click) => (
                    <motion.span
                        key={click.id}
                        initial={{ opacity: 1, top: click.y - 20, left: click.type === 'passive' ? '50%' : click.x }}
                        animate={{ opacity: 0, top: click.y - 200, scale: click.isCritical ? 1.5 : 1}}
                        transition={{duration: 0.8, ease: 'easeOutQuad'}}
                        exit={{ opacity: 0 }}
                        style={click.type === 'passive' ? { translateX: '-50%' } : {}}
                        className={`fixed pointer-events-none text-4xl font-black z-50 drop-shadow-lg
                            ${click.type === 'passive'
                            ? 'text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]'
                            : click.isCritical
                                ? 'text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] scale-150'
                                : 'text-purple-400'
                        }`}
                    >
                        +{click.value}{click.isCritical && "!"}
                    </motion.span>
                ))}
            </AnimatePresence>
        </div>
    );
}
