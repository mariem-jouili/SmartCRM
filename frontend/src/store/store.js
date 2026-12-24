import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout } from "./slices/authSlice";
import { setUnauthorizedHandler } from "../services/api";

const store = configureStore({
    reducer: {
        auth: authReducer,
    },
});

setUnauthorizedHandler(() => {
    store.dispatch(logout());
});

export default store;
