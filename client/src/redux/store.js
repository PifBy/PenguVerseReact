import { configureStore } from "@reduxjs/toolkit";
import {authSlice} from "./features/auth/authSlice";
import {gameSlice} from "./features/game/gameSlice";
import {questSlice} from "./features/game/questSlice";
import marketplaceSlice from "./features/marketplace/marketplaceSlice";

export const store = configureStore({
    reducer: {
        auth: authSlice.reducer,
        game: gameSlice.reducer,
        quests: questSlice.reducer,
        marketplace: marketplaceSlice,
    }
})