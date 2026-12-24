import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchCurrentUser,
    setInitialized,
} from "../store/slices/authSlice";
import tokenService from "../services/tokenService";

function AuthInitializer({ children }) {
    const dispatch = useDispatch();

    const initialized = useSelector(
        (state) => state.auth.initialized
    );

    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;

        started.current = true;

        const token = tokenService.getToken();

        if (token) {
            dispatch(fetchCurrentUser());
        } else {
            dispatch(setInitialized());
        }
    }, [dispatch]);

    if (!initialized) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">
                    Loading session...
                </p>
            </div>
        );
    }

    return children;
}

export default AuthInitializer;
