
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

function Modal({ isOpen, onClose, title, children }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    return (
        <dialog
            ref={dialogRef}
            aria-label={title}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl p-0 backdrop:bg-black/50"
        >

            <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4 border-b border-gray-200">

                <h2 className="text-xl font-semibold text-gray-800">
                    {title}
                </h2>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    className="rounded-lg p-2 text-gray-500 hover:bg-slate-100 hover:text-gray-800"
                >
                    <X className="w-6 h-6" />
                </button>

            </div>

            <div className="p-6">
                {children}
            </div>

        </dialog>
    );
}

export default Modal;
