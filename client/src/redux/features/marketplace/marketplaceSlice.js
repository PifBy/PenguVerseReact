import { createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "../../../utils/axios";

export const fetchListings = createAsyncThunk(
    'marketplace/fetchListings',
    async (params = {}) => {
        const { data } = await axios.get('/marketplace', { params });
        return data;
    }
)
export const createListing = createAsyncThunk(
    'marketplace/createListing',
    async ({ penguinId, priceFuin, priceDFO }) => {
        const { data } = await axios.post('/marketplace', { penguinId, priceFuin, priceDFO });
        return data;
    }
)

export const buyListing = createAsyncThunk(
    'marketplace/buyListing',
    async (listingId) => {
        const { data } = await axios.post(`/marketplace/buy/${listingId}`);
        return data;
    }
)

export const cancelListing = createAsyncThunk(
    'marketplace/cancelListing',
    async (listingId) => {
        const { data } = await axios.delete(`/marketplace/cancel/${listingId}`);
        return data;
    }
)

export const fetchSalesHistory = createAsyncThunk(
    'marketplace/fetchSalesHistory',
    async ({ mySales = false } = {}) => {
        const { data } = await axios.get('/marketplace/history', {
            params: { mySales }
        });
        return data;
    }
);

const marketplaceSlice = createSlice({
    name: "marketplace",
    initialState: {
        listings: [],
        isLoading: false,
        historyLoading: false,
        error: null,
        salesHistory: [],
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchListings.pending, (state) => { state.isLoading = true })
            .addCase(fetchListings.fulfilled, (state, action) => {
                state.isLoading = false;
                state.listings = action.payload;
            })
            .addCase(fetchListings.rejected, (state) => { state.isLoading = false })

            .addCase(createListing.fulfilled, (state, action) => {
                state.listings.unshift(action.payload.listing);
            })
            .addCase(buyListing.fulfilled, (state, action) => {
                state.listings = state.listings.filter(
                    l => l._id !== action.meta.arg
                );
            })
            .addCase(cancelListing.fulfilled, (state, action) => {
                state.listings = state.listings.filter(
                    l => l._id !== action.meta.arg
                );
            })

            .addCase(fetchSalesHistory.pending, (state) => { state.historyLoading = true })
            .addCase(fetchSalesHistory.fulfilled, (state, action) => {
                state.historyLoading = false;
                state.salesHistory = action.payload;
            })
            .addCase(fetchSalesHistory.rejected, (state) => { state.historyLoading = false })
    }
})

export default marketplaceSlice.reducer;