type Listener = (data: string) => void;

const listeners = new Set<Listener>();

export function subscribe(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(data: string) {
  listeners.forEach((fn) => fn(data));
}
