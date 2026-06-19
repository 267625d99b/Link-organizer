"use client";

import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";

interface ToastItem {
  id: number;
  message: string;
}

let toastId = 0;
let addToast: ((msg: string) => void) | null = null;

export function showToast(message: string) {
  addToast?.(message);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    addToast = (message: string) => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, message }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    };
    return () => { addToast = null; };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[60] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="bg-gray-900 text-white text-sm px-4 py-3 rounded-xl shadow-lg animate-slideUp flex items-center gap-3 max-w-sm">
          <span>{t.message}</span>
          <button onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))} className="p-0.5 hover:bg-white/10 rounded-full">
            <FiX size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
