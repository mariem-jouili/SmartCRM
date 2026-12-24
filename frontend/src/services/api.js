import axios from "axios";
import tokenService from "./tokenService";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

let onUnauthorized = null;

// Configuration de la déconnexion automatique
export const setUnauthorizedHandler = (handler) => {
    onUnauthorized = handler;
};

// Intercepteur des requêtes
api.interceptors.request.use(
    (config) => {
        const token = tokenService.getToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercepteur des réponses
api.interceptors.response.use(
    (response) => response,

    (error) => {
        const isAuthRequest = [
            "/auth/login",
            "/auth/register",
        ].includes(error.config?.url);

        if (
            error.response?.status === 401 &&
            !isAuthRequest &&
            error.config?.headers?.Authorization === `Bearer ${tokenService.getToken()}`
        ) {
            onUnauthorized?.();
        }

        return Promise.reject(error);
    }
);

export default api;
