const listeners = new Set<() => void>();
export function invalidate() { listeners.forEach(f => f()); }
export function subscribe(f: () => void) { listeners.add(f); return () => { listeners.delete(f); }; }
