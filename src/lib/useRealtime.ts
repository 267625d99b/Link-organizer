"use client";

import { useEffect, useRef } from "react";

export function useRealtime(onEvent: (event: { type: string; name?: string }) => void) {
  const cb = useRef(onEvent);
  cb.current = onEvent;

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("update", (e) => {
      try {
        cb.current(JSON.parse(e.data));
      } catch {}
    });
    return () => es.close();
  }, []);
}
