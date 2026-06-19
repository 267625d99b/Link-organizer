import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emit } from "@/lib/events";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { name } = await request.json();
    if (!name) return NextResponse.json({ error: "اسم التصنيف مطلوب" }, { status: 400 });
    const category = await prisma.category.update({
      where: { id: Number(params.id) },
      data: { name },
    });
    emit(JSON.stringify({ type: "category_updated", name }));
    return NextResponse.json(category);
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.category.delete({ where: { id: Number(params.id) } });
    emit(JSON.stringify({ type: "category_deleted" }));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
