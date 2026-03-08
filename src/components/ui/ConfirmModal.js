'use client';

/**
 * Reusable Confirmation Modal
 * Replaces browser window.confirm() with a themed React modal.
 */
export default function ConfirmModal({
    title,
    message,
    confirmLabel = 'Confirm',
    onConfirm,
    onCancel,
    type = 'primary'
}) {
    // Dynamic styling based on type
    const confirmClass = type === 'danger'
        ? 'bg-red-500 hover:bg-red-400 text-white'
        : 'btn-primary';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onCancel}
            />

            {/* Modal Card */}
            <div className="relative glass-card max-w-sm w-full animate-fade-in space-y-5 border border-white/10 shadow-2xl">
                <h3 className="text-xl font-bold">{title}</h3>
                <div className="text-dark-300 text-sm leading-relaxed">
                    {message}
                </div>

                <div className="flex gap-3 justify-end pt-2">
                    <button
                        onClick={onCancel}
                        className="btn-secondary text-sm py-2 px-4"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`${confirmClass} text-sm py-2 px-4 rounded-xl font-semibold transition-all`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
