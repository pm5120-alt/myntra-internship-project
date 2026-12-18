const crypto = require('node:crypto');
function history(a, b, now = Date.now()) { const m = new Map(); for (const x of [...a, ...b]) {
    const t = Math.min(Number(x.at), now);
    if (x.productId && Number.isFinite(t) && t >= 0 && (!m.has(String(x.productId)) || m.get(String(x.productId)).at < t))
        m.set(String(x.productId), { productId: String(x.productId), at: t });
} return [...m.values()].sort((a, b) => b.at - a.at || a.productId.localeCompare(b.productId)).slice(0, 50); }
function rank(products, { views = [], wishlist = [], purchases = [], favorites = [] } = {}, now = Date.now()) { const affinity = new Map(); const byId = new Map(products.map(p => [String(p._id), p])); const add = (id, weight) => { const p = byId.get(String(id)); if (p)
    affinity.set(p.category, (affinity.get(p.category) || 0) + weight); }; views.forEach(v => add(v.productId, 3 * Math.exp(-(now - v.at) / 2592000000))); wishlist.forEach(id => add(id, 5)); purchases.forEach(id => add(id, 4)); favorites.forEach(c => affinity.set(c, (affinity.get(c) || 0) + 6)); const seeds = views.slice(0, 10).map(v => byId.get(String(v.productId))).filter(Boolean); const similarity = p => seeds.length ? seeds.reduce((n, x) => n + 0.5 * (x.category === p.category) + 0.3 * (x.brand && x.brand === p.brand ? 1 : 0) + 0.2 * (1 - Math.min(1, Math.abs((x.price || 0) - (p.price || 0)) / Math.max(1, x.price || 0, p.price || 0))), 0) / seeds.length : 0; const max = Math.max(1, ...affinity.values()), pop = Math.max(1, ...products.map(p => (p.views || 0) + 2 * (p.sales || 0))); const excluded = new Set(purchases.map(String)); return products.filter(p => (p.variants || []).some(v => v.stock > 0) && !excluded.has(String(p._id))).map(p => ({ ...p, score: 0.6 * (affinity.get(p.category) || 0) / max + 0.15 * similarity(p) + 0.25 * ((p.views || 0) + 2 * (p.sales || 0)) / pop, reason: affinity.has(p.category) ? 'Behavioral affinity, brand/price similarity and popularity' : 'Popularity / cold start' })).sort((a, b) => b.score - a.score || String(a._id).localeCompare(String(b._id))).slice(0, 20); }
function quantity(n) { if (!Number.isInteger(n) || n < 1 || n > 99)
    throw Object.assign(new Error('Quantity must be an integer from 1 to 99'), { status: 400 }); return n; }
function signature(raw, sig, secret) { if (!secret || !/^[a-f0-9]{64}$/.test(sig || ''))
    return false; return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), crypto.createHmac('sha256', secret).update(raw).digest()); }
module.exports = { history, rank, quantity, signature };
