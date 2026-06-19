"use client";

import { FiAlertTriangle } from "react-icons/fi";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "حذف",
  cancelLabel = "إلغاء",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 animate-fadeIn" onClick={onCancel}>
      <div className="card w-full max-w-sm mx-4 text-center animate-slideUp" onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <FiAlertTriangle size={24} className="text-red-500" />
        </div>
        <h3 className="text-h4 mb-2">{title}</h3>
        <p className="text-sm text-gray-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel} className="btn-secondary">{cancelLabel}</button>
          <button onClick={onConfirm} className="btn-primary !bg-red-600 hover:!bg-red-700">{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
