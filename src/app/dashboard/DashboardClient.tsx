"use client";

import { useEffect, useState } from "react";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import AppLayout from "@/components/AppLayout";
import Link from "next/link";
import { FiLink, FiFolder, FiExternalLink } from "react-icons/fi";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface Site {
  id: number; name: string; url: string; description: string; image: string;
  category: { id: number; name: string } | null; createdAt: string;
}

export default function DashboardClient({
  totalSites, totalCategories, recentSites,
}: {
  totalSites: number; totalCategories: number; recentSites: Site[];
}) {
  const [stats, setStats] = useState<{ byCategory: Record<string, number>; byDay: Record<string, number> } | null>(null);

  useEffect(() => {
    fetch("/api/stats").then((r) => r.json()).then(setStats);
  }, []);

  const catChart = stats ? {
    labels: Object.keys(stats.byCategory),
    datasets: [{
      data: Object.values(stats.byCategory),
      backgroundColor: ["#0b57d0", "#7c3aed", "#059669", "#dc2626", "#d97706", "#0891b2", "#db2777", "#4f46e5", "#0d9488", "#e11d48"],
      borderWidth: 0,
    }],
  } : null;

  const dayChart = stats ? {
    labels: Object.keys(stats.byDay).map((d) => new Date(d).toLocaleDateString("ar-SA", { weekday: "short" })),
    datasets: [{
      label: "المواقع",
      data: Object.values(stats.byDay),
      backgroundColor: "#0b57d0",
      borderRadius: 6,
    }],
  } : null;

  return (
    <AppLayout>
      <h1 className="text-h1 mb-6">لوحة التحكم</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-[#0b57d0]/10 rounded-full flex items-center justify-center">
            <FiLink size={24} className="text-accent" />
          </div>
          <div>
            <p className="text-sm text-gray-500">المواقع المحفوظة</p>
            <p className="text-2xl font-semibold">{totalSites}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-[#0b57d0]/10 rounded-full flex items-center justify-center">
            <FiFolder size={24} className="text-accent" />
          </div>
          <div>
            <p className="text-sm text-gray-500">التصنيفات</p>
            <p className="text-2xl font-semibold">{totalCategories}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-[#0b57d0]/10 rounded-full flex items-center justify-center">
            <FiLink size={24} className="text-accent" />
          </div>
          <div>
            <p className="text-sm text-gray-500">إجمالي المواقع</p>
            <p className="text-2xl font-semibold">{totalSites}</p>
          </div>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="card">
            <h2 className="text-h4 mb-4">توزيع التصنيفات</h2>
            <div className="max-h-[250px] flex justify-center">
              {catChart && <Doughnut data={catChart} options={{ cutout: "70%", plugins: { legend: { position: "bottom", labels: { font: { size: 11 } } } } }} />}
            </div>
          </div>
          <div className="card">
            <h2 className="text-h4 mb-4">النشاط خلال 7 أيام</h2>
            <div className="max-h-[250px]">
              {dayChart && <Bar data={dayChart} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-h3">آخر المواقع المضافة</h2>
          <Link href="/sites" className="btn-link">عرض الكل</Link>
        </div>
        {recentSites.length === 0 ? (
          <p className="text-gray-500 text-center py-8">لا توجد مواقع بعد. <Link href="/sites" className="text-accent underline">أضف موقعك الأول</Link></p>
        ) : (
          <div className="space-y-3">
            {recentSites.map((site) => (
              <div key={site.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-medium">{site.name}</p>
                  {site.category && <span className="text-xs text-gray-500">{site.category.name}</span>}
                </div>
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs !min-w-0 !min-h-0 !px-3 !py-1">
                  <FiExternalLink size={14} className="ml-1" />
                  فتح
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
