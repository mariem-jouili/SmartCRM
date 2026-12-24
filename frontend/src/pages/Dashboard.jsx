import LogoutButton from "../components/LogoutButton";

function Dashboard() {
    return (
        <div className="p-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">
                    Dashboard
                </h1>

                <LogoutButton />
            </div>
        </div>
    );
}

export default Dashboard;