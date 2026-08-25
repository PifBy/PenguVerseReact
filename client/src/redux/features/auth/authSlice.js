import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "../../../utils/axios.js";

const initialState = {
    user: null,
    token: null,
    isLoading: false,
    status: null,
}

export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async ({username, email, password}) => {
        try {
            const {data} = await axios.post('/auth/register', {
                    username, email, password
                });
            if (data.token) {
                window.localStorage.setItem('token', data.token);
            }

            return data
        } catch (error) {
            console.log(error)
        }
    }
)

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async ({username, password}) => {
        try {
            const {data} = await axios.post('/auth/login', {
                username, password
            });
            if (data.token) {
                window.localStorage.setItem('token', data.token);
            }

            return data
        } catch (error) {
            console.log(error)
        }
    }
)

export const getMe = createAsyncThunk(
    'auth/getMe',
    async () => {
        try {
            const {data} = await axios.get('/auth/me');
            return data
        } catch (error) {
            console.log(error)
        }
    }
)

export const updateUser = createAsyncThunk(
    'auth/updateUser',
    async (userData, {rejectWithValue}) => {
        try {
            const {data} = await axios.patch('/auth/updateUser', userData);
            return data
        } catch (error) {
           return rejectWithValue(error.response?.data || { message: "Something went wrong!" } )
        }
    }
)

export const updateAvatar = createAsyncThunk(
    'auth/updateAvatar',
    async ({avatar, type}, {rejectWithValue}) => {
        try {
            const { data } = await axios.patch('/auth/updateAvatar', { avatar, type })
            return data
        } catch (error) {
            return rejectWithValue(error.response?.data || { message: "Something went wrong!" } )
        }
    }
)

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null
            state.token = null
            state.isLoading = false
            state.status = "You have logged out!"
            window.localStorage.removeItem('token');
        },
        clearStatus: (state) => {
            state.status = null
        },
        setActivePenguinInState: (state, action) => {
            if (!state.user) return;
            state.user.activePenguin = action.payload;
        },
        updateUserInventory: (state, action) => {
            if (state.user && state.user.inventory) {
                state.user.inventory.push(action.payload);
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Register
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.status = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.status = action.payload?.message;
                state.user = action.payload?.user;
                state.token = action.payload?.token;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.status = action.payload?.message;
            })

            // Login

            .addCase(loginUser.pending, (state) => {
                    state.isLoading = true;
                    state.status = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                    state.isLoading = false;
                    state.status = action.payload?.message;
                    state.user = action.payload?.user;
                    state.token = action.payload?.token;
            })
            .addCase(loginUser.rejected, (state, action) => {
                    state.isLoading = false
                    state.status = action.payload?.message
            })

        // Check auth

            .addCase(getMe.pending, (state) => {
                state.isLoading = true;
                state.status = null;
            })
            .addCase(getMe.fulfilled, (state, action) => {
                state.isLoading = false;
                state.status = action.payload?.message;
                state.user = action.payload?.user;
                state.token = action.payload?.token;
            })
            .addCase(getMe.rejected, (state, action) => {
                state.status = action.payload?.message;
                state.isLoading = false;
            })

        // Update user

            .addCase(updateUser.pending, (state) => {
                state.isLoading = true;
                state.status = null;
            })
            .addCase(updateUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload?.user;
                state.status = action.payload?.message;
            })
            .addCase(updateUser.rejected, (state, action) => {
                state.status = action.payload?.message;
                state.isLoading = false;
            })

            .addCase(updateAvatar.fulfilled, (state, action) => {
                state.user = action.payload?.user;
                state.status = action.payload.message;
            });
    }
})

export const checkIsAuth = (state) => Boolean(state.auth.token)

export const {logout,updateUserInventory, setActivePenguinInState, clearStatus} = authSlice.actions
export default authSlice.reducer;