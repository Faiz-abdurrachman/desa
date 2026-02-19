import { useEffect } from 'react';

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;

    const timeoutId = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timeoutId);
  }, [toast, onClose]);

  if (!toast) {
    return null;
  }

  const isSuccess = toast.type === 'success';

  return (
    <div className="fixed bottom-5 right-5 z-[70] w-[min(92vw,360px)] animate-toast-in">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${
          isSuccess ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'
        }`}
      >
        <div className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full ${isSuccess ? 'bg-emerald-200' : 'bg-rose-200'}`}>
          {isSuccess ? (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m5 13 4 4L19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{isSuccess ? 'Success' : 'Error'}</p>
          <p className="text-sm">{toast.message}</p>
        </div>

        <button type="button" onClick={onClose} className="rounded-md p-1 text-current/70 transition hover:bg-black/5 hover:text-current">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default Toast;
