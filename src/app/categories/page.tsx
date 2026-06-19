import { prisma } from "@/lib/prisma";
import CategoriesClient from "./CategoriesClient";

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { sites: true } } },
    orderBy: { id: "asc" },
  });

  return (
    <CategoriesClient categories={JSON.parse(JSON.stringify(categories))} />
  );
}
