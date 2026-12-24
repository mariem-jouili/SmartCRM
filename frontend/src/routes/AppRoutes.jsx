import { Routes, Route, Navigate } from "react-router-dom";

import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import Users from '../pages/Users'
import Clients from '../pages/Clients'
import Opportunities from '../pages/Opportunities'
import Interactions from '../pages/Interactions'
import Profile from '../pages/Profile'
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import MainLayout from "../layouts/MainLayout";
function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/clients" element={<Clients />} />
                <Route path="/opportunities" element={<Opportunities />} />
                <Route path="/interactions" element={<Interactions />} />
                <Route path="/profile" element={<Profile />} />
                <Route element={<RoleRoute allowedRoles={["admin"]} />}>
                    <Route path="/users" element={<Users />} />
                </Route>
                </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

    )
}

export default AppRoutes