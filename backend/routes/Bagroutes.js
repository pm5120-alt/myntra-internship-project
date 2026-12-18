const r = require('express').Router(), B = require('../models/Bag'), P = require('../models/Product'), { quantity } = require('../domain');
r.use(require('../auth'));
r.get('/validate', async (q, s) => { const rows = await B.find({ userId: q.userId, saved: false }).populate('productId'); s.json(rows.map(b => ({ id: b._id, priceChanged: b.quotedPrice !== b.productId?.price, available: !!b.productId?.variants.some(v => v.sku === b.sku && v.stock >= b.quantity), currentPrice: b.productId?.price }))); });
r.get('/:userid', async (q, s) => s.json(await B.find({ userId: q.userId }).populate('productId')));
r.post('/', async (q, s) => { const p = await P.findById(q.body.productId); const v = p?.variants.find(v => q.body.sku ? v.sku === q.body.sku : v.size === q.body.size); if (!v)
    return s.status(400).json({ message: 'Select an available variant' }); const n = quantity(q.body.quantity ?? 1); if (v.stock < n)
    return s.status(409).json({ message: 'Insufficient stock' }); const filter = { userId: q.userId, productId: p._id, sku: v.sku }; const limit = Math.min(99, v.stock); let item;
try {
    item = await B.findOneAndUpdate({ ...filter, quantity: { $lte: limit - n } }, { $inc: { quantity: n, version: 1 }, $set: { saved: false }, $setOnInsert: { size: v.size, color: v.color, quotedPrice: p.price } }, { upsert: true, new: true, runValidators: true });
} catch (error) {
    if (error.code !== 11000) throw error;
    item = await B.findOneAndUpdate({ ...filter, quantity: { $lte: limit - n } }, { $inc: { quantity: n, version: 1 }, $set: { saved: false } }, { new: true, runValidators: true });
    if (!item) return s.status(409).json({ message: 'Cart quantity exceeds stock or maximum' });
} s.json(item); });
r.patch('/:id', async (q, s) => { const set = {}; if (q.body.acceptPrice === true) {
    const row = await B.findOne({ _id: q.params.id, userId: q.userId }).populate('productId');
    if (!row?.productId)
        return s.sendStatus(404);
    set.quotedPrice = row.productId.price;
} if (q.body.quantity !== undefined)
    set.quantity = quantity(q.body.quantity); if (typeof q.body.saved === 'boolean')
    set.saved = q.body.saved; if (!Number.isInteger(q.body.version))
    return s.status(400).json({ message: 'Version required' }); const item = await B.findOneAndUpdate({ _id: q.params.id, userId: q.userId, version: q.body.version }, { $set: set, $inc: { version: 1 } }, { new: true, runValidators: true }); if (!item)
    return s.status(409).json({ message: 'Cart changed; refresh' }); s.json(item); });
r.delete('/:id', async (q, s) => { await B.deleteOne({ _id: q.params.id, userId: q.userId }); s.json({ ok: true }); });
module.exports = r;
