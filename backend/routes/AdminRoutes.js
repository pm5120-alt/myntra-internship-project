// Local operator API: separate secret; never exposed by the mobile app.
const r = require('express').Router(), m = require('mongoose'), crypto = require('crypto'), P = require('../models/Product'), O = require('../models/Order'), W = require('../models/Wishlist'), { enqueue } = require('../notifications');
r.use((q, s, next) => { const a = Buffer.from(q.headers['x-admin-key'] || ''), b = Buffer.from(process.env.ADMIN_SECRET || ''); if (b.length < 32 || a.length !== b.length || !crypto.timingSafeEqual(a, b))
    return s.sendStatus(403); next(); });
r.patch('/products/:id', async (q, s) => { const session = await m.startSession(); try {
    await session.withTransaction(async () => { const p = await P.findById(q.params.id).session(session); if (!p)
        throw Object.assign(Error('Product missing'), { status: 404 }); const before = p.price, stock = p.variants.reduce((n, v) => n + v.stock, 0); if (q.body.price !== undefined) {
        if (!Number.isFinite(q.body.price) || q.body.price < 0)
            throw Object.assign(Error('Invalid price'), { status: 400 });
        p.price = q.body.price;
    } if (q.body.sku) {
        const v = p.variants.find(v => v.sku === q.body.sku);
        if (!v || !Number.isInteger(q.body.stock) || q.body.stock < 0)
            throw Object.assign(Error('Invalid stock'), { status: 400 });
        v.stock = q.body.stock;
    } await p.save({ session }); const events = []; if (p.price < before)
        events.push('price-drop'); if (stock === 0 && p.variants.some(v => v.stock > 0))
        events.push('back-in-stock'); for (const category of events) {
        for (const w of await W.find({ productId: p._id }).session(session))
            await enqueue(w.userId, category, `${category}:${p._id}:${p.updatedAt.getTime()}:${w.userId}`, { productId: p._id, price: p.price }, session);
    } });
    s.json({ ok: true });
}
finally {
    await session.endSession();
} });
r.patch('/orders/:id', async (q, s) => { const transitions = { Processing: ['Shipped'], Shipped: ['Delivered'], 'Return requested': ['Returned'] }; const session = await m.startSession(); try {
    await session.withTransaction(async () => { const o = await O.findById(q.params.id).session(session); if (!o)
        throw Object.assign(Error('Order missing'), { status: 404 }); if (!transitions[o.status]?.includes(q.body.status))
        throw Object.assign(Error('Invalid transition'), { status: 409 }); if (q.body.status === 'Returned') {
        for (const i of o.items)
            await P.updateOne({ _id: i.productId, 'variants.sku': i.sku }, { $inc: { 'variants.$.stock': i.quantity, sales: -i.quantity } }, { session });
        if (o.paymentStatus === 'paid')
            o.paymentStatus = 'refund-pending';
    } o.status = q.body.status; o.tracking.timeline.push({ status: o.status, timestamp: new Date().toISOString() }); await o.save({ session }); await enqueue(o.userId, o.status === 'Shipped' ? 'shipping' : o.status === 'Delivered' ? 'delivery' : 'payment', `status:${o._id}:${o.status}`, { orderId: o._id, status: o.status }, session); });
    s.json({ ok: true });
}
finally {
    await session.endSession();
} });
r.post('/campaigns', async (q, s) => { if (typeof q.body.key !== 'string' || !q.body.key || typeof q.body.message !== 'string' || q.body.message.length > 500)
    return s.sendStatus(400); for await (const user of require('../models/User').find().cursor())
    await enqueue(user._id, 'promotion', `promo:${q.body.key}:${user._id}`, { message: q.body.message }); s.json({ ok: true }); });
module.exports = r;
