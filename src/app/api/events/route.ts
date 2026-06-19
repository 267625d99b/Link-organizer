import { subscribe } from "@/lib/events";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  let closed = false;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue("event: connected\ndata: {}\n\n");
      const unsub = subscribe((data) => {
        if (!closed) controller.enqueue(`event: update\ndata: ${data}\n\n`);
      });
      request.signal.addEventListener("abort", () => {
        closed = true;
        unsub();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
