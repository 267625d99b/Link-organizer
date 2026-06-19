import { NextResponse } from "next/server";

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_\u0600-\u06FF\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

export async function POST(request: Request) {
  try {
    const { categories, title, description, url } = await request.json();
    if (!categories?.length) return NextResponse.json({ suggestedId: null });

    const text = `${url || ""} ${title || ""} ${description || ""}`;
    const tokens = new Set(tokenize(text));

    let bestMatch: { id: number; score: number } | null = null;

    for (const cat of categories) {
      const catTokens = tokenize(cat.name);
      let score = 0;
      for (const t of catTokens) {
        if (tokens.has(t)) score += 2;
      }
      if (url) {
        const urlLower = url.toLowerCase();
        for (const t of catTokens) {
          if (urlLower.includes(t)) score += 1;
        }
      }
      if (description) {
        const descLower = description.toLowerCase();
        for (const t of catTokens) {
          if (descLower.includes(t)) score += 1;
        }
      }
      if (score > 0 && (!bestMatch || score > bestMatch.score)) {
        bestMatch = { id: cat.id, score };
      }
    }

    return NextResponse.json({ suggestedId: bestMatch?.id ?? null });
  } catch {
    return NextResponse.json({ suggestedId: null });
  }
}
