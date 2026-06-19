import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [sites, categories] = await Promise.all([
    prisma.site.findMany({ select: { id: true, categoryId: true, createdAt: true } }),
    prisma.category.findMany({ select: { id: true, name: true } }),
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const byCategory: Record<string, number> = {};
  for (const s of sites) {
    const name = s.categoryId ? catMap[s.categoryId] || "بدون تصنيف" : "بدون تصنيف";
    byCategory[name] = (byCategory[name] || 0) + 1;
  }

  const now = new Date();
  const days: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-CA");
    days[key] = 0;
  }
  for (const s of sites) {
    const key = new Date(s.createdAt).toLocaleDateString("en-CA");
    if (key in days) days[key]++;
  }

  return NextResponse.json({ byCategory, byDay: days, total: sites.length });
}
