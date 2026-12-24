
import { LoaderCircle } from "lucide-react";

function LoadingSpinner({ message = "Loading..." }) {
    return (
        <div
            role="status"
            className="flex flex-col items-center justify-center py-12 gap-3"
        >
            <LoaderCircle
                className="w-10 h-10 text-blue-600 animate-spin"
                aria-hidden="true"
            />

            <p className="text-gray-500">
                {message}
            </p>
        </div>
    );
}

export default LoadingSpinner;
