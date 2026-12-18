const r = require('express').Router(), W = require('../models/Wishlist'), P = require('../models/Product');
r.use(require('../auth'));
r.get('/:userid', async (q, s) => s.json(await W.find({ userId: q.userId }).populate('productId')));
r.post('/', async (q, s) => { if (!await P.exists({ _id: q.body.productId }))
    return s.sendStatus(404); s.json(await W.findOneAndUpdate({ userId: q.userId, productId: q.body.productId }, { $setOnInsert: { userId: q.userId, productId: q.body.productId } }, { upsert: true, new: true })); });
r.delete('/:id', async (q, s) => { await W.deleteOne({ _id: q.params.id, userId: q.userId }); s.json({ ok: true }); });
module.exports = r;
