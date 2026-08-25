import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../../utils/axios.js";

const initialState = {
    quests: [
        {
            id: 'daily',
            title: "Daily Reward",
            reward: 1000,
            icon: "fa-calendar-day",
            type: 'timer',
            lastClaimed: null
        },
    ],
    isLoading: false
}

export const claimQuestReward = createAsyncThunk(
    'quest/claimReward',
    async ({ questId, reward }) => {
        try {
            const { data } = await axios.post('/quests/complete', { questId, reward });
            return data;
        } catch (error) {
            console.log(error);
        }
    }
);

export const questSlice = createSlice({
    name: "quest",
    initialState,
    reducers: {
        setQuests: (state, action) => {
            state.quests = action.payload;
        },
        completeQuest: (state, action) => {
            const quest = state.quests.find(q => q.id === action.payload);
            if (quest) {
                if (quest.type === 'once') quest.isCompleted = true;
                if (quest.type === 'timer') quest.lastClaimed = new Date().toISOString();
            }
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(claimQuestReward.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(claimQuestReward.fulfilled, (state, action) => {
                state.isLoading = false;
                const { completedQuests, lastDailyClaim } = action.payload;
                state.quests = state.quests.map(q => {
                    if (q.id === 'daily') return { ...q, lastClaimed: lastDailyClaim };
                    return { ...q, isCompleted: completedQuests.includes(q.id) };
                });
            })
            .addCase(claimQuestReward.rejected, (state) => {
                state.isLoading = false;
            });
    }
})

export const { completeQuest, setQuests } = questSlice.actions;
export default questSlice.reducer;