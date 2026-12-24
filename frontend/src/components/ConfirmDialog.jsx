
import { TriangleAlert } from "lucide-react";
import Modal from "./Modal";

function ConfirmDialog({
                           isOpen,
                           onClose,
                           onConfirm,
                           title = "Confirm deletion",
                           message = "Are you sure you want to delete this item?",
                           loading = false,
                       }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={() => {
                if (!loading) onClose();
            }}
            title={title}
        >

            <div className="flex items-start gap-4">

                <TriangleAlert className="w-10 h-10 text-red-500 shrink-0" />

                <div>
                    <p className="text-gray-700">
                        {message}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                        This action cannot be undone.
                    </p>
                </div>

            </div>

            <div className="flex justify-end gap-3 mt-6">

                <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={loading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                    {loading ? "Deleting..." : "Delete"}
                </button>

            </div>

        </Modal>
    );
}

export default ConfirmDialog;
