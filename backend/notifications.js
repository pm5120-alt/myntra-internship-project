const m = require('mongoose'), crypto = require('node:crypto');
const categories = ['order', 'payment', 'shipping', 'delivery', 'price-drop', 'back-in-stock', 'promotion', 'abandoned-cart'];
const schema = new m.Schema({ userId: { type: m.Schema.Types.ObjectId, required: true }, category: { type: String, enum: categories }, key: { type: String, unique: true }, payload: m.Schema.Types.Mixed, readAt: {type:Date,default:null}, status: { type: String, default: 'pending' }, attempts: { type: Number, default: 0 }, due: { type: Date, default: Date.now }, lease: String, deliveredDeviceIds: [m.Schema.Types.ObjectId], log: [String] }, { timestamps: true });
schema.index({ status: 1, due: 1 });
schema.index({ userId: 1, createdAt: -1 });
const N = m.model('Notification', schema), D = m.model('Device', new m.Schema({ userId: { type: m.Schema.Types.ObjectId, index: true }, token: { type: String, unique: true } }));
async function enqueue(userId, category, key, payload, session, due = new Date()) { if (!categories.includes(category))
    throw Error('Unknown category'); await N.updateOne({ key }, { $setOnInsert: { userId, category, key, payload, status: 'pending', due } }, { upsert: true, session }); }
// Adapter contract: accepted, invalid-token, or retry. Default never contacts Expo.
const localTransport = { async send(token, payload) { return { status: 'local-test', detail: 'Local test transport; no native push delivered' }; } };
async function tick(transport = localTransport) { const now = new Date(); await N.updateMany({ status: 'processing', due: { $lte: now } }, { $set: { status: 'pending' } }); await N.updateMany({status:'pending',attempts:{$gte:5}},{$set:{status:'failed'},$push:{log:'Retry limit exhausted after lease recovery'}}); const lease = crypto.randomUUID(); const n = await N.findOneAndUpdate({ status: 'pending', due: { $lte: now }, attempts: { $lt: 5 } }, { $set: { status: 'processing', lease, due: new Date(Date.now() + 60000) }, $inc: { attempts: 1 } }, { new: true }); if (!n)
    return; const log = []; try {
    const a = await require('./models/Activity').findOne({ userId: n.userId });
    let status = 'disabled';
    if (!a?.disabled.includes(n.category)) {
        const devices = await D.find({ userId: n.userId });
        const delivered = new Set((n.deliveredDeviceIds || []).map(String));
        for (const d of devices) {
            if (delivered.has(String(d._id))) continue;
            const activeLease = await N.updateOne({ _id: n._id, lease }, { $set: { due: new Date(Date.now() + 60000) } });
            if (activeLease?.matchedCount === 0) return;
            const result = await transport.send(d.token, n.payload);
            const detail = result.detail || result.status;
            if (result.status === 'invalid-token') {
                await D.deleteOne({ _id: d._id, userId: n.userId });
                await N.updateOne({ _id: n._id, lease }, { $push: { log: detail } });
            } else if (['accepted', 'local-test'].includes(result.status)) {
                await N.updateOne({ _id: n._id, lease }, { $addToSet: { deliveredDeviceIds: d._id }, $push: { log: detail } });
                delivered.add(String(d._id));
            } else {
                log.push(detail);
                throw Error('Delivery retry requested');
            }
        }
        status = delivered.size ? (transport === localTransport ? 'local-test' : 'accepted') : 'in-app';
        if (!delivered.size) log.push('No valid registered devices; retained in notification inbox');
        else if (transport === localTransport) log.push('Simulation only');
    }
    await N.updateOne({ _id: n._id, lease }, { $set: { status }, $push: { log: { $each: log } } });
}
catch (e) {
    await N.updateOne({ _id: n._id, lease }, { $set: { status: n.attempts >= 5 ? 'failed' : 'pending', due: new Date(Date.now() + 2 ** n.attempts * 1000) }, $push: { log: { $each: [...log, String(e.message)] } } });
} }
async function schedule() { const B = require('./models/Bag'); const rows = await B.aggregate([{ $match: { saved: false } }, { $group: { _id: '$userId', lastChange: { $max: '$updatedAt' } } }, {$match:{lastChange:{$lt:new Date(Date.now()-3600000)}}}, { $limit: 500 }]); for (const row of rows)
    await enqueue(row._id, 'abandoned-cart', 'cart:' + row._id + ':' + new Date(row.lastChange).getTime(), { screen: '/bag', message: 'Your shopping bag is waiting' }); }
module.exports = { N, D, categories, enqueue, tick, schedule, localTransport };
