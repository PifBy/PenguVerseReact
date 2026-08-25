import {useDispatch, useSelector} from "react-redux";
import {useEffect} from "react";
import {calculatePenguinStats} from "../utils/penguinMath";
import {passiveClicks} from "../redux/features/game/gameSlice";

export const usePassiveIncome = () => {
    const dispatch = useDispatch()
    const { user } = useSelector((state) => state.auth)

    useEffect(() => {
        if (!user?.activePenguin?.dna) return;

        const stats = calculatePenguinStats(user?.activePenguin?.dna);
        const yieldPerSecond = user?.activePenguin?.passiveYieldPerHour || stats?.passiveYield || 0;

        if (yieldPerSecond <= 0) return

        const interval = setInterval(() => {
            dispatch(passiveClicks(yieldPerSecond))
        }, 3000)

        return () => clearInterval(interval)
    }, [user?.activePenguin?._id, dispatch])
}