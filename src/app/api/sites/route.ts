import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emit } from "@/lib/events";

export async function GET() {
  const sites = await prisma.site.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: true },
  });
  return NextResponse.json(sites);
}

export async function POST(request: Request) {
  try {
    const { name, url, description, image, categoryId } = await request.json();
    const site = await prisma.site.create({
      data: {
        name,
        url,
        description: description || "",
        image: image || "",
        categoryId: categoryId || null,
        userId: 1,
      },
      include: { category: true },
    });
    emit(JSON.stringify({ type: "site_added", name: site.name }));
    return NextResponse.json(site);
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
