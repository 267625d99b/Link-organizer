"use client";

import Link from "next/link";
import { FiHome } from "react-icons/fi";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 px-4">
      <h1 className="text-[72px] font-serif text-accent leading-none">404</h1>
      <p className="text-gray-500 text-center max-w-md">
        الصفحة التي تبحث عنها غير موجودة. قد يكون الرابط خطأ أو تم حذف الصفحة.
      </p>
      <Link href="/dashboard" className="btn-primary">
        <FiHome size={16} className="ml-1" />
        العودة للرئيسية
      </Link>
    </div>
  );
}
