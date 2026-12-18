// Real MongoDB tests: opt-in isolated replica set only. Never fake transaction results.
const { test } = require('node:test'), assert = require('node:assert/strict');
const uri = process.env.TEST_MONGO_URI;
test('Replica-set checkout, concurrency, isolation and rollback', { skip: !uri }, async () => { assert(uri.includes('myntra_test'), 'Use dedicated myntra_test database'); const m = require('mongoose'), P = require('../models/Product'), B = require('../models/Bag'), U = require('../models/User'), O = require('../models/Order'); process.env.JWT_SECRET = 'isolated-integration-test-secret-long'; const { app } = require('../server'); await m.connect(uri); for (const model of Object.values(m.models))
    await model.init(); const server = app.listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r)); const url = 'http://127.0.0.1:' + server.address().port; const run = Date.now(); let user, product; try {
    user = await U.create({ fullName: 'Synthetic Test', email: `test-${run}@example.invalid`, password: 'unused-hash' });
    product = await P.create({ name: 'Synthetic', price: 100, category: 'Test', variants: [{ sku: 'T', size: 'M', color: 'Blue', stock: 5 }] });
    const token = require('jsonwebtoken').sign({}, process.env.JWT_SECRET, { subject: String(user._id) });
    const headers = { authorization: 'Bearer ' + token, 'content-type': 'application/json' };
    const payload = { productId: String(product._id), sku: 'T', quantity: 1 };
    const adds = await Promise.all(Array.from({ length: 8 }, () => fetch(url + '/bag', { method: 'POST', headers, body: JSON.stringify(payload) })));
    assert(adds.every(r => [200, 409].includes(r.status)));
    assert.equal(await B.countDocuments({ userId: user._id }), 1);
    const bag = await B.findOne({ userId: user._id });
    await B.updateOne({ _id: bag._id }, { $set: { quantity: 2 } });
    const checkout = () => fetch(url + '/order/create/ignored', { method: 'POST', headers: { ...headers, 'idempotency-key': 'test-' + run }, body: JSON.stringify({ shippingAddress: 'Synthetic address only', paymentMethod: 'COD' }) });
    const response = await checkout();
    assert.equal(response.status, 200, await response.clone().text());
    const order = await response.json();
    assert.equal(order.total, 200);
    assert.equal((await P.findById(product._id)).variants[0].stock, 3);
    assert.equal(await B.countDocuments({ userId: user._id }), 0);
    assert.equal((await checkout()).status, 200);
    assert.equal(await O.countDocuments({ userId: user._id }), 1);
    await B.create({ userId: user._id, productId: product._id, sku: 'T', quantity: 4, quotedPrice: 100 });
    const failed = await fetch(url + '/order/create/ignored', { method: 'POST', headers: { ...headers, 'idempotency-key': 'rollback-' + run }, body: JSON.stringify({ shippingAddress: 'Synthetic address only', paymentMethod: 'COD' }) });
    assert.equal(failed.status, 409);
    assert.equal((await P.findById(product._id)).variants[0].stock, 3);
    assert.equal(await B.countDocuments({ userId: user._id }), 1);
    const other = require('jsonwebtoken').sign({}, process.env.JWT_SECRET, { subject: new m.Types.ObjectId().toString() });
    assert.equal((await fetch(url + '/order/' + order._id + '/invoice', { headers: { authorization: 'Bearer ' + other } })).status, 404);
}
finally {
    if (user) {
        await B.deleteMany({ userId: user._id });
        await O.deleteMany({ userId: user._id });
        await require('../notifications').N.deleteMany({ userId: user._id });
        await U.deleteOne({ _id: user._id });
    }
    if (product)
        await P.deleteOne({ _id: product._id });
    await new Promise(r => server.close(r));
    await m.disconnect();
} });
