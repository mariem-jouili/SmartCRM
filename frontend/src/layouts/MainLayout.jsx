import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function MainLayout() {
    const drawer = useRef(null);
    const { pathname } = useLocation();

    useEffect(() => {
        drawer.current.close();
        window.scrollTo(0, 0);
        document.title = pathname[1].toUpperCase() + pathname.slice(2) + " · SmartCRM";
    }, [pathname]);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 64rem)");
        const close = () => drawer.current.close();
        desktop.addEventListener("change", close);
        return () => desktop.removeEventListener("change", close);
    }, []);

    return (
        <div className="flex min-h-dvh bg-slate-50">
            <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
            <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 lg:block">
                <Sidebar />
            </aside>
            <dialog ref={drawer} id="navigation" aria-label="Workspace navigation"
                    className="h-dvh max-h-none w-72 max-w-[90vw] bg-slate-900 backdrop:bg-slate-950/50"
                    onClick={event => { if (event.target === drawer.current) drawer.current.close(); }}>
                <Sidebar close={() => drawer.current.close()} />
            </dialog>
            <div className="min-w-0 flex-1">
                <Navbar open={() => drawer.current.showModal()} />
                <main id="content" tabIndex={-1} className="mx-auto max-w-[1600px] p-4 outline-none sm:p-6 xl:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
