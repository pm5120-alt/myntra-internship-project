// Authenticated SSE invalidation. Durable state is always re-fetched after reconnect.
const clients = new Map();
function publish(userId) { for (const response of clients.get(String(userId)) || [])
    response.write('event: change\ndata: {}\n\n'); }
function stream(q, s) { s.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' }); s.flushHeaders(); const key = String(q.userId); if (!clients.has(key))
    clients.set(key, new Set()); clients.get(key).add(s); s.write('event: change\ndata: {}\n\n'); const timer = setInterval(() => { if (Date.now() > q.authExpires) {
    s.end();
    return;
} s.write(': heartbeat\n\n'); }, 15000); q.on('close', () => { clearInterval(timer); clients.get(key)?.delete(s); if (!clients.get(key)?.size)
    clients.delete(key); }); }
function watch() { return require('mongoose').connection.watch([], { fullDocument: 'updateLookup' }).on('change', () => { for (const key of clients.keys())
    publish(key); }).on('error', e => console.error('Replica-set change stream unavailable:', e.message)); }
module.exports = { publish, stream, watch };
