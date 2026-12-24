import { Routes, Route } from 'react-router-dom'

import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import Dashboard from '../pages/Dashboard'
import Users from '../pages/Users'
import Clients from '../pages/Clients'
import Opportunities from '../pages/Opportunities'
import Interactions from '../pages/Interactions'
import Profile from '../pages/Profile'
import NotFound from '../pages/NotFound'

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/interactions" element={<Interactions />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    )
}

export default AppRoutes