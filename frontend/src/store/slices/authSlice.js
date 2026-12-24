import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import authService from "../../services/authService";
import tokenService from "../../services/tokenService";

export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async (credentials, { rejectWithValue }) => {
        try {
            const { token, user } = await authService.login(credentials);
            tokenService.setToken(token);
            return user;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Login failed");
        }
    }
);

export const fetchCurrentUser = createAsyncThunk(
    "auth/fetchCurrentUser",
    async () => {
        const { user } = await authService.getMe();
        return user;
    }
);

const initialState = {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
    initialized: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loggedOut: () => ({ ...initialState, initialized: true }),
        clearError(state) {
            state.error = null;
        },
        setInitialized(state) {
            state.initialized = true;
        },
    },
    extraReducers: (builder) => {
        builder
            .addMatcher(isAnyOf(loginUser.pending, fetchCurrentUser.pending), (state) => {
                state.loading = true;
                state.error = null;
            })
            .addMatcher(isAnyOf(loginUser.fulfilled, fetchCurrentUser.fulfilled), (state, action) => {
                if (!state.loading) return;
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
                state.initialized = true;
            })
            .addMatcher(isAnyOf(loginUser.rejected, fetchCurrentUser.rejected), (state, action) => {
                if (!state.loading) return;
                return {
                    ...initialState,
                    initialized: true,
                    error: action.payload ?? "Unable to restore session",
                };
            });
    },
});

export const { clearError, setInitialized } = authSlice.actions;

export const logout = () => (dispatch) => {
    tokenService.removeToken();
    dispatch(authSlice.actions.loggedOut());
};

export default authSlice.reducer;
