import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sites = await prisma.site.findMany({ select: { id: true, url: true } });
  const results = await Promise.allSettled(
    sites.map(async (site) => {
      try {
        const res = await fetch(site.url, { method: "HEAD", signal: AbortSignal.timeout(10000) });
        return { id: site.id, url: site.url, status: res.status, ok: res.ok };
      } catch {
        try {
          const res = await fetch(site.url, { method: "GET", signal: AbortSignal.timeout(10000) });
          return { id: site.id, url: site.url, status: res.status, ok: res.ok };
        } catch {
          return { id: site.id, url: site.url, status: 0, ok: false };
        }
      }
    })
  );

  const checked = results.map((r) =>
    r.status === "fulfilled" ? r.value : { id: 0, url: "", status: 0, ok: false }
  );

  return NextResponse.json({
    total: checked.length,
    working: checked.filter((c) => c.ok).length,
    broken: checked.filter((c) => !c.ok).length,
    details: checked,
  });
}
