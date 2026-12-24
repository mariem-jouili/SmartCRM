
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function MainLayout() {
    return (
        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex flex-1 flex-col min-w-0">

                <Navbar />

                <main className="flex-1 p-6">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default MainLayout;
