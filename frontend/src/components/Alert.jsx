
import {
    CheckCircle,
    AlertCircle,
    TriangleAlert,
    Info,
    X,
} from "lucide-react";

const alertTypes = {
    success: {
        icon: CheckCircle,
        style: "bg-green-50 text-green-700 border-green-200",
    },
    error: {
        icon: AlertCircle,
        style: "bg-red-50 text-red-700 border-red-200",
    },
    warning: {
        icon: TriangleAlert,
        style: "bg-yellow-50 text-yellow-700 border-yellow-200",
    },
    info: {
        icon: Info,
        style: "bg-blue-50 text-blue-700 border-blue-200",
    },
};

function Alert({ type = "info", message, onClose }) {
    if (!message) return null;

    const config = alertTypes[type] ?? alertTypes.info;
    const Icon = config.icon;

    return (
        <div
            role={type === "error" ? "alert" : "status"}
            className={`flex items-center gap-3 p-4 rounded-lg border ${config.style}`}
        >

            <Icon className="w-5 h-5 shrink-0" />

            <p className="flex-1 text-sm font-medium">
                {message}
            </p>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Dismiss alert"
                >
                    <X className="w-5 h-5" />
                </button>
            )}

        </div>
    );
}

export default Alert;
