import React, {useEffect, useRef} from 'react';
import {useDispatch, useSelector} from "react-redux";
import {setBalance} from "../redux/features/game/gameSlice";
import { setQuests } from "../redux/features/game/questSlice";

import {Tapper} from "../components/Tapper";
import {BalanceHeader} from "../components/BalanceHeader";
import {QuestsButton} from "../components/QuestsButton";
import {ActiveHero} from "../components/ActiveHero";
import SideMenu from "../components/SideMenu";

export const MainPage = () => {
    const dispatch = useDispatch();
    const user = useSelector((state) => state.auth.user);
    const isInitialized = useRef(false);
    const { quests } = useSelector((state) => state.quests);

    useEffect(() => {
        const hasReloaded = sessionStorage.getItem('pageReloaded');

        if (!hasReloaded) {
            sessionStorage.setItem('pageReloaded', 'true');
            window.location.reload();
        }

        return () => sessionStorage.removeItem('pageReloaded');
    }, []);

    useEffect(() => {
        if (user && user.fuinBalance !== undefined && !isInitialized.current) {
            dispatch(setBalance(user.fuinBalance));

            const updatedQuests = [
                {
                    id: 'daily',
                    title: "Daily Reward",
                    reward: 1000,
                    icon: "fa-calendar-day",
                    type: 'timer',
                    lastClaimed: user.lastDailyClaim
                },
            ];

            dispatch(setQuests(updatedQuests));
            isInitialized.current = true;
        }


    }, [user?.lastDailyClaim, user?.fuinBalance, dispatch]);

    return (
        <div className="h-screen w-full flex flex-col items-center bg-black/20 overflow-hidden fixed inset-0"
        >
            <BalanceHeader />

            <div className="flex-1 w-full flex flex-col lg:grid lg:grid-cols-3 items-center px-4 overflow-hidden relative">

                <div className="hidden lg:block">
                    <SideMenu />
                </div>

                <div className="flex-1 flex items-center justify-center relative w-100">
                    <div className="lg:hidden absolute left-0 z-20">
                        <SideMenu />
                    </div>
                    <div className="ml-20 mt-10 md:ml-0 md:mt-0">
                        <Tapper />
                    </div>
                </div>

                <div className="ml-20 sm:flex w-fit lg:w-auto justify-center lg:justify-end pb-4 lg:pb-0 z-20 md:ml-0">
                    <ActiveHero user={user}/>
                </div>
            </div>

            <div className="w-full flex flex-col items-center pb-6">
                {isInitialized.current && <QuestsButton />}
            </div>
        </div>
    );
};