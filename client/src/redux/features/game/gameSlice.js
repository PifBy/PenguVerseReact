import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "../../../utils/axios.js";

const initialState = {
    clicks: 0,
    unpushedClicks: 0,
    isSyncing: false,
};

export const syncClicks = createAsyncThunk(
    'game/syncClicks',
    async (clicks) => {
        try {
            const { data } = await axios.post('/game/update-score', { clicks });
            return data;
        } catch (error) {
            console.log(error);
        }
    }
);

export const gameSlice = createSlice({
    name: "game",
    initialState,
    reducers: {
        addClick: (state, action) => {
            const power = action.payload || 1;
            state.clicks += power;
            state.unpushedClicks += power;
        },
        setBalance: (state, action) => {
            state.clicks = action.payload;
            state.unpushedClicks = 0;
        },
        passiveClicks: (state, action) => {
            const passive = action.payload || 0;
            state.clicks += passive
            state.unpushedClicks += passive;
            state.lastPassiveTick = {
                value: action.payload,
                timestamp: Date.now()
            };
        },
        addCriticalClicks: (state, action) => {
            const critical = action.payload || 0;
            state.clicks += critical;
        },
        resetGame: (state) => {
            state.clicks = 0;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(syncClicks.pending, (state) => {
                state.isSyncing = true;
            })
            .addCase(syncClicks.fulfilled, (state, action) => {
                state.isSyncing = false;
                if (action.payload?.clicks !== undefined) {
                    state.clicks = action.payload.clicks;
                    state.unpushedClicks = 0;
                }
            })
            .addCase(syncClicks.rejected, (state) => {
                state.isSyncing = false;
            })
    }
})

export const { addClick, passiveClicks,addCriticalClicks, setBalance, resetGame } = gameSlice.actions;
export default gameSlice.reducer;