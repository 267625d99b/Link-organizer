"use client";

import { useEffect, useState } from "react";

function getColors(name: string): [string, string] {
  const palettes: [string, string][] = [
    ["#0b57d0", "#1557b0"],
    ["#7c3aed", "#6d28d9"],
    ["#059669", "#047857"],
    ["#dc2626", "#b91c1c"],
    ["#d97706", "#b45309"],
    ["#0891b2", "#0e7490"],
    ["#4f46e5", "#4338ca"],
    ["#db2777", "#be185d"],
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
}

export default function SiteThumbnail({ url, name }: { url: string; name: string }) {
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [colors] = useState(() => getColors(name));

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.data?.screenshot?.url) {
          setScreenshot(data.data.screenshot.url);
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [url]);

  return (
    <div className="w-full h-32 rounded-lg overflow-hidden mb-3 relative bg-gray-100">
      {screenshot ? (
        <img
          src={screenshot}
          alt=""
          className="w-full h-full object-cover"
          onError={() => setScreenshot(null)}
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <span className="text-white/80 text-2xl font-medium">{name.charAt(0)}</span>
          )}
        </div>
      )}
    </div>
  );
}
