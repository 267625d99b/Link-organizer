import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    if (!url) return NextResponse.json({ error: "URL مطلوب" }, { status: 400 });

    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const html = await res.text();

    const extract = (regex: RegExp): string => {
      const m = html.match(regex);
      return m ? m[1].trim() : "";
    };

    const ogTitle = extract(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i);
    const title = extract(/<title>([^<]*)<\/title>/i);
    const ogDesc = extract(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
    const metaDesc = extract(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i);
    const ogImage = extract(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i);
    const keywords = extract(/<meta[^>]+name="keywords"[^>]+content="([^"]+)"/i);

    return NextResponse.json({
      title: ogTitle || title || "",
      description: ogDesc || metaDesc || "",
      image: ogImage || "",
      keywords: keywords || "",
    });
  } catch (e: any) {
    if (e?.name === "TimeoutError") {
      return NextResponse.json({ error: "انتهت مهلة الاتصال" }, { status: 408 });
    }
    return NextResponse.json({ error: "تعذر جلب معلومات الموقع" }, { status: 500 });
  }
}
