import { invalidate } from './events';
import * as storage from './persistence';
import api from './api';
let pending = Promise.resolve();
export async function readAnonymous() { const parts = await Promise.all(Array.from({ length: 5 }, (_, i) => storage.getItemAsync('anonymousHistory.' + i))); return parts.flatMap(v => JSON.parse(v || '[]')); }
async function writeAnonymous(views: any[]) { for (let i = 0; i < 5; i++)
    await storage.setItemAsync('anonymousHistory.' + i, JSON.stringify(views.slice(i * 10, i * 10 + 10))); }
export function recordView(productId: string) { pending = pending.catch(() => { }).then(async () => { const token = await storage.getItemAsync('authToken'); const entry = { productId, at: Date.now() }; if (token) {
    await api.post('/activity/views', { views: [entry] }, { headers: { Authorization: 'Bearer ' + token } });
}
else {
    const old = await readAnonymous();
    await writeAnonymous([entry, ...old.filter((v: any) => v.productId !== productId)].slice(0, 50));
} invalidate(); }); return pending; }
export async function mergeHistory() { await pending.catch(() => { }); const views = await readAnonymous(); if (views.length) {
    await api.post('/activity/views', { views });
    await writeAnonymous([]);
} }

export async function clearAnonymousHistory() { await pending.catch(()=>{}); await writeAnonymous([]); invalidate(); }
