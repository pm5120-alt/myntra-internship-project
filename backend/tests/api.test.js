const { test, before, after } = require('node:test'), assert = require('node:assert/strict'), jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'offline-test-secret-32-characters-long';
const { app } = require('../server');
let server, base;
before(async () => { server = app.listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r)); base = 'http://127.0.0.1:' + server.address().port; });
after(() => new Promise(r => server.close(r)));
for (const route of ['/activity', '/notifications', '/bag/507f1f77bcf86cd799439011', '/wishlist/507f1f77bcf86cd799439011', '/order/user/507f1f77bcf86cd799439011', '/sync'])
    test('Reject unauthenticated ' + route, async () => assert.equal((await fetch(base + route)).status, 401));
test('Reject forged JWT', async () => { const token = jwt.sign({}, 'wrong', { subject: '507f1f77bcf86cd799439011' }); assert.equal((await fetch(base + '/activity', { headers: { authorization: 'Bearer ' + token } })).status, 401); });
test('Reject expired JWT', async () => { const token = jwt.sign({}, process.env.JWT_SECRET, { subject: '507f1f77bcf86cd799439011', expiresIn: -1 }); assert.equal((await fetch(base + '/activity', { headers: { authorization: 'Bearer ' + token } })).status, 401); });
test('Reject unsigned payment event', async () => assert.equal((await fetch(base + '/payment/webhook', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 401));
test('Reject unauthorized operator mutation', async () => assert.equal((await fetch(base + '/admin/campaigns', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 403));
test('Credential validation runs before DB access', async () => assert.equal((await fetch(base + '/user/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'bad', password: 'short' }) })).status, 400));
test('Authenticated checkout requires idempotency key', async () => { const token = jwt.sign({}, process.env.JWT_SECRET, { subject: '507f1f77bcf86cd799439011' }); assert.equal((await fetch(base + '/order/create/other-user', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: '{}' })).status, 400); });
test('Cart rejects noninteger version before DB access', async () => { const token = jwt.sign({}, process.env.JWT_SECRET, { subject: '507f1f77bcf86cd799439011' }); assert.equal((await fetch(base + '/bag/507f1f77bcf86cd799439011', { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ quantity: 2 }) })).status, 400); });
