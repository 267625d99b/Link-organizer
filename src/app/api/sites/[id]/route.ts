import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emit } from "@/lib/events";

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { name, url, description, image, categoryId } = await request.json();
    const site = await prisma.site.update({
      where: { id: Number(params.id) },
      data: { name, url, description, image, categoryId: categoryId || null },
      include: { category: true },
    });
    emit(JSON.stringify({ type: "site_updated", name: site.name }));
    return NextResponse.json(site);
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.site.delete({ where: { id: Number(params.id) } });
    emit(JSON.stringify({ type: "site_deleted" }));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "حدث خطأ" }, { status: 500 });
  }
}
