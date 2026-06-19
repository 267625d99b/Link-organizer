import { prisma } from "@/lib/prisma";
import SitesClient from "./SitesClient";

export default async function SitesPage() {
  const [sites, categories] = await Promise.all([
    prisma.site.findMany({ orderBy: { createdAt: "desc" }, include: { category: true } }),
    prisma.category.findMany(),
  ]);

  return (
    <SitesClient sites={JSON.parse(JSON.stringify(sites))} categories={JSON.parse(JSON.stringify(categories))} />
  );
}
