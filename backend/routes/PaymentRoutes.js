const r = require('express').Router(), m = require('mongoose'), { signature } = require('../domain'), O = require('../models/Order');
const E = m.model('PaymentEvent', new m.Schema({ eventId: { type: String, unique: true }, orderId: m.Schema.Types.ObjectId, status: String, amount: Number, receivedAt: { type: Date, default: Date.now } }));
r.post('/', async (q, s) => { if (!signature(q.body, q.headers['x-signature'], process.env.PAYMENT_WEBHOOK_SECRET))
    return s.status(401).json({ message: 'Invalid signature' }); let event; try {
    event = JSON.parse(q.body.toString());
}
catch {
    return s.sendStatus(400);
} if (!event.eventId || typeof event.eventId !== 'string' || !['paid', 'failed', 'refunded'].includes(event.status) || !Number.isFinite(event.amount))
    return s.sendStatus(400); const session = await m.startSession(); try {
    await session.withTransaction(async () => { const existing = await E.findOne({ eventId: event.eventId }).session(session); if (existing) {
        if (String(existing.orderId) !== event.orderId || existing.amount !== event.amount || existing.status !== event.status)
            throw Object.assign(new Error('Event ID already used'), { status: 409 });
        return;
    } const o = await O.findById(event.orderId).session(session); if (!o || o.total !== event.amount || (event.status === 'refunded' ? o.paymentStatus !== 'refund-pending' : o.status === 'Cancelled' || ['paid', 'refunded', 'refund-pending'].includes(o.paymentStatus)))
        throw Object.assign(new Error('Payment does not match payable order'), { status: 409 }); await E.create([event], { session }); o.paymentStatus = event.status; await o.save({ session }); await require('../notifications').enqueue(o.userId, 'payment', 'payment:' + event.eventId, { orderId: o._id, status: event.status }, session); });
    s.json({ ok: true });
}
finally {
    await session.endSession();
} });
module.exports = r;
