import { Link } from 'react-router-dom'

function Home() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100">
            <h1 className="text-4xl font-bold text-blue-600">
                Welcome to SmartCRM
            </h1>

            <p className="mt-4 text-gray-600">
                Customer Relationship Management
            </p>

            <div className="mt-6 flex gap-4">
                <Link
                    to="/login"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg"
                >
                    Login
                </Link>

                <Link
                    to="/register"
                    className="bg-white text-blue-600 px-6 py-3 rounded-lg border"
                >
                    Register
                </Link>
            </div>
        </div>
    )
}

export default Home