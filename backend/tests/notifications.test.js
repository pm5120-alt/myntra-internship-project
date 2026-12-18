// Isolated worker orchestration tests with explicitly stubbed persistence; not DB integration.
const { test } = require('node:test'), assert = require('node:assert/strict'), { N, D, tick } = require('../notifications'), A = require('../models/Activity');
for (const scenario of ['disabled', 'local', 'invalid', 'retry'])
    test('Worker ' + scenario + ' with stubbed persistence', async () => { const original = [N.updateMany, N.findOneAndUpdate, N.updateOne, D.find, D.deleteOne, A.findOne]; const writes = []; let removed = false; N.updateMany = async () => { }; N.findOneAndUpdate = async () => ({ _id: 'n', userId: 'u', category: 'order', payload: {}, attempts: 1 }); N.updateOne = async (f, u) => { writes.push(u); }; D.find = async () => [{ _id: 'd', token: 'token' }]; D.deleteOne = async () => { removed = true; }; A.findOne = async () => ({ disabled: scenario === 'disabled' ? ['order'] : [] }); try {
        const adapter = { send: async () => ({ status: scenario === 'invalid' ? 'invalid-token' : scenario === 'retry' ? 'retry' : 'accepted' }) };
        await tick(scenario === 'local' ? undefined : adapter);
        if (scenario === 'invalid')
            assert(removed);
        if (scenario === 'disabled')
            assert.equal(writes.at(-1).$set.status, 'disabled');
        if (scenario === 'retry')
            assert.equal(writes.at(-1).$set.status, 'pending');
        if (scenario === 'local')
            assert.equal(writes.at(-1).$set.status, 'local-test');
    }
    finally {
        [N.updateMany, N.findOneAndUpdate, N.updateOne, D.find, D.deleteOne, A.findOne] = original;
    } });
