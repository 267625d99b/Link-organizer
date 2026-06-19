"use client";

import { FiLoader } from "react-icons/fi";

export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
      <FiLoader size={32} className="text-accent animate-spin" />
      <p className="text-sm text-gray-500">جاري التحميل...</p>
    </div>
  );
}
