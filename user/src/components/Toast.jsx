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
      <div className="w-full sm:w-auto max-w-md rounded-full bg-primary text-on-primary px-gutter-lg py-gutter-sm shadow-xl flex items-center justify-between sm:justify-start gap-gutter-sm border border-outline-variant">
        <span className="inline-flex items-center gap-gutter-sm min-w-0">
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="font-label text-label-md truncate">{toast.message}</span>
        </span>
        <button
          type="button"
          onClick={() => dispatch(clearToast())}
          aria-label="Dismiss notification"
          className="ml-1 shrink-0 opacity-70 hover:opacity-100"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>
    </div>
  );
}
