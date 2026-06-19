"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiGrid, FiLink, FiFolder, FiMenu, FiX } from "react-icons/fi";
import ToastContainer from "./Toast";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { href: "/dashboard", label: "لوحة التحكم", icon: FiGrid },
    { href: "/sites", label: "المواقع", icon: FiLink },
    { href: "/categories", label: "التصنيفات", icon: FiFolder },
  ];

  return (
    <div className="min-h-screen flex">
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out flex-shrink-0 ${
          sidebarOpen ? "w-64 opacity-100" : "w-0 opacity-0"
        }`}
      >
        <aside className="w-64 bg-white border-l border-gray-200 p-4 flex flex-col h-full">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="شعار" className="w-7 h-7" />
              <h2 className="text-base font-medium font-serif">منظم المواقع</h2>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="p-1.5 hover:bg-gray-100 rounded-full">
              <FiX size={18} />
            </button>
          </div>
          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-[100px] text-sm transition-colors ${
                    isActive
                      ? "bg-[#0b57d0] text-white"
                      : "text-text hover:bg-gray-100"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-4 border-t border-gray-100 mt-4">
            <p className="text-xs text-gray-400 text-center">بـ <span className="text-accent">♥</span> من <span className="font-medium text-gray-500">شهيد</span></p>
          </div>
        </aside>
      </div>
      <main className="flex-1 p-8 overflow-auto relative">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="fixed top-4 right-4 z-50 p-2.5 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-gray-50 transition-all hover:shadow-md animate-fadeIn"
          >
            <FiMenu size={18} />
          </button>
        )}
        {children}
      </main>
      <ToastContainer />
    </div>
  );
}
