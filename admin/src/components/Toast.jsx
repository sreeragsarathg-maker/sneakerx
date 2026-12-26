import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToast, selectUI } from '../store/slices/uiSlice';

export default function Toast() {
  const dispatch = useDispatch();
  const { toast } = useSelector(selectUI);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      dispatch(clearToast());
    }, 2800);
    return () => clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 toast-enter flex justify-center sm:block"
    >
      <div className="w-full sm:w-auto max-w-md rounded-none bg-[#251B1D] text-[#F3EBDD] px-4 sm:px-5 py-3 shadow-[0_20px_42px_rgba(8,3,5,0.85),0_0_26px_rgba(84,28,42,0.45)] flex items-center justify-between sm:justify-start gap-3 border border-[#F3EBDD]/35">
        <span className="inline-flex items-center gap-3 min-w-0">
          <span
            className="inline-flex items-center justify-center w-6 h-6 bg-[#541C2A] border border-[#F3EBDD]/30 text-[#F3EBDD] shrink-0"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-[15px]">check</span>
          </span>
          <span className="font-mono text-xs uppercase tracking-wider truncate">{toast.message}</span>
        </span>
        <button
          type="button"
          onClick={() => dispatch(clearToast())}
          aria-label="Dismiss notification"
          className="ml-1 shrink-0 text-[#D6CBBB] hover:text-[#F3EBDD]"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </div>
  );
}
