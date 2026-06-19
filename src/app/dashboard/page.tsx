import { prisma } from "@/lib/prisma";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const [recentSites, totalCategories, totalSites] = await Promise.all([
    prisma.site.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { category: true } }),
    prisma.category.count(),
    prisma.site.count(),
  ]);

  return (
    <DashboardClient
      totalSites={totalSites}
      totalCategories={totalCategories}
      recentSites={JSON.parse(JSON.stringify(recentSites))}
    />
  );
}
