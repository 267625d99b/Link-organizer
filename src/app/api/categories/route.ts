import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emit } from "@/lib/events";

export async function GET() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { sites: true } } },
  });
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  try {
    const { name } = await request.json();
    if (!name) return NextResponse.json({ error: "اسم التصنيف مطلوب" }, { status: 400 });
    const category = await prisma.category.create({
      data: { name, userId: 1 },
    });
    emit(JSON.stringify({ type: "category_added", name }));
    return NextResponse.json(category);
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
