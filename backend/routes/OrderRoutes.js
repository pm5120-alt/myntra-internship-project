const r = require('express').Router(), m = require('mongoose'), crypto = require('node:crypto'), B = require('../models/Bag'), P = require('../models/Product'), O = require('../models/Order');
r.use(require('../auth'));
r.post('/create/:userId', async (q, s) => { const key = q.headers['idempotency-key']; if (typeof key !== 'string' || key.length > 100 || !key)
    return s.status(400).json({ message: 'Idempotency-Key required' }); if (!['COD', 'UPI', 'Card', 'Cash on Delivery', 'Credit Card'].includes(q.body.paymentMethod) || typeof q.body.shippingAddress !== 'string' || q.body.shippingAddress.length < 5)
    return s.status(400).json({ message: 'Valid payment method and address required' }); const session = await m.startSession(); let order; try {
    await session.withTransaction(async () => { order = await O.findOne({ userId: q.userId, requestKey: key }).session(session); if (order)
        return; const bag = await B.find({ userId: q.userId, saved: false }).session(session); if (!bag.length)
        throw Object.assign(new Error('Empty cart'), { status: 400 }); const items = []; for (const b of bag) {
        require('../domain').quantity(b.quantity);
        const p = await P.findOneAndUpdate({ _id: b.productId, variants: { $elemMatch: { sku: b.sku, stock: { $gte: b.quantity } } } }, { $inc: { 'variants.$.stock': -b.quantity, sales: b.quantity } }, { new: true, session });
        if (!p)
            throw Object.assign(new Error('Stock unavailable'), { status: 409 });
        if (!Number.isFinite(p.price) || p.price < 0)
            throw Object.assign(new Error('Invalid catalog price'), { status: 409 });
        if (p.price !== b.quotedPrice)
            throw Object.assign(new Error('Price changed; remove and add item to accept current price'), { status: 409 });
        items.push({ productId: p._id, name: p.name, brand: p.brand, images: p.images, sku: b.sku, size: b.size, color: b.color, price: p.price, quantity: b.quantity });
    } const total = items.reduce((n, x) => n + Math.round(x.price * 100) * x.quantity, 0) / 100; [order] = await O.create([{ userId: q.userId, requestKey: key, invoice: 'INV-' + crypto.randomUUID(), date: new Date().toISOString(), items, total, shippingAddress: q.body.shippingAddress, paymentMethod: q.body.paymentMethod, tracking: { timeline: [{ status: 'Processing', timestamp: new Date().toISOString() }] } }], { session }); await B.deleteMany({ _id: { $in: bag.map(x => x._id) } }, { session }); await require('../notifications').enqueue(q.userId, 'order', 'order:' + order._id, { orderId: order._id }, session); });
    s.json(order);
}
finally {
    await session.endSession();
} });
r.get('/user/:userid', async (q, s) => { const filter = { userId: q.userId }; for (const k of ['status', 'paymentMethod'])
    if (q.query[k])
        filter[k] = String(q.query[k]); if (q.query.from || q.query.to) {
    filter.createdAt = {};
    for (const [key, op] of [['from', '$gte'], ['to', '$lte']])
        if (q.query[key]) {
            const d = new Date(String(q.query[key]));
            if (!Number.isFinite(+d))
                return s.status(400).json({ message: 'Invalid date' });
            filter.createdAt[op] = d;
        }
} const page = Math.max(1, parseInt(q.query.page) || 1), limit = Math.min(50, Math.max(1, parseInt(q.query.limit) || 20)); const sort = q.query.sort === 'oldest' ? { createdAt: 1, _id: 1 } : q.query.sort === 'total' ? { total: -1, _id: 1 } : { createdAt: -1, _id: -1 }; const [items, total] = await Promise.all([O.find(filter).sort(sort).skip((page - 1) * limit).limit(limit), O.countDocuments(filter)]); s.set('X-Total-Count', String(total)); s.json(q.query.page ? { items, total, page, limit, pages: Math.ceil(total / limit) } : items); });
r.post('/:id/:action', async (q, s, next) => { if (q.params.action === 'reorder')
    return next(); const session = await m.startSession(); try {
    await session.withTransaction(async () => { const o = await O.findOne({ _id: q.params.id, userId: q.userId }).session(session); if (!o)
        throw Object.assign(new Error('Order not found'), { status: 404 }); if (q.params.action === 'return') {
        if (o.status !== 'Delivered')
            throw Object.assign(new Error('Only delivered orders can request returns'), { status: 409 });
        o.status = 'Return requested';
    }
    else if (q.params.action === 'cancel') {
        if (o.status !== 'Processing')
            throw Object.assign(new Error('Cannot cancel this order'), { status: 409 });
        for (const i of o.items)
            await P.updateOne({ _id: i.productId, 'variants.sku': i.sku }, { $inc: { 'variants.$.stock': i.quantity, sales: -i.quantity } }, { session });
        o.status = 'Cancelled';
        if (o.paymentStatus === 'paid')
            o.paymentStatus = 'refund-pending';
    }
    else
        throw Object.assign(new Error('Unknown action'), { status: 400 }); o.tracking.timeline.push({ status: o.status, timestamp: new Date().toISOString() }); await o.save({ session }); });
    s.json({ ok: true });
}
finally {
    await session.endSession();
} });
r.get('/:id/invoice', async (q, s) => { const o = await O.findOne({ _id: q.params.id, userId: q.userId }); if (!o)
    return s.sendStatus(404); s.type('application/pdf').set('Content-Disposition', `attachment; filename="${o.invoice}.pdf"`).send(require('../invoice')(o)); });
r.post('/:id/reorder', async (q, s) => { const session = await m.startSession(); try {
    await session.withTransaction(async () => { const o = await O.findOne({ _id: q.params.id, userId: q.userId }).session(session); if (!o)
        throw Object.assign(new Error('Order not found'), { status: 404 }); for (const i of o.items) {
        const p = await P.findById(i.productId).session(session);
        const v = p?.variants.find(v => v.sku === i.sku);
        if (!v || v.stock < i.quantity)
            throw Object.assign(new Error('Reorder item unavailable'), { status: 409 });
        const old = await B.findOne({ userId: q.userId, productId: i.productId, sku: i.sku }).session(session);
        const n = (old?.quantity || 0) + i.quantity;
        require('../domain').quantity(n);
        if (n > v.stock)
            throw Object.assign(new Error('Insufficient stock'), { status: 409 });
        await B.updateOne({ userId: q.userId, productId: i.productId, sku: i.sku }, { $set: { quantity: n, size: v.size, color: v.color, saved: false, quotedPrice: p.price }, $inc: { version: 1 } }, { upsert: true, session });
    } });
    s.json({ ok: true, message: 'Review current prices in your bag' });
}
finally {
    await session.endSession();
} });
module.exports = r;
