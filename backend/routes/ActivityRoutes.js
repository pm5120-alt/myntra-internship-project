const r = require('express').Router(), A = require('../models/Activity'), P = require('../models/Product'), W = require('../models/Wishlist'), O = require('../models/Order'), { history, rank } = require('../domain');
r.use(require('../auth'));
r.get('/', async (q, s) => s.json(await A.findOne({ userId: q.userId }) || { views: [], theme: 'system', favorites: [], disabled: [] }));
r.post('/views', async (q, s) => { if (!Array.isArray(q.body.views) || q.body.views.length > 50)
    return s.status(400).json({ message: 'At most 50 views' }); if(q.body.views.some(v=>!v||typeof v.productId!=="string"||!Number.isFinite(v.at)||v.at<0)) return s.status(400).json({message:"Invalid product view"}); const ids = q.body.views.map(x => x.productId); if (ids.some(id => !require('mongoose').isValidObjectId(id)))
    return s.status(400).json({ message: 'Invalid product' }); const valid = new Set((await P.find({ _id: { $in: ids } }).select('_id')).map(p => String(p._id))); const incoming = q.body.views.filter(v => valid.has(v.productId)); try { await A.updateOne({ userId: q.userId }, { $setOnInsert: { views: [], version: 0 } }, { upsert: true }); } catch(error) { if(error.code!==11000) throw error; } for (let i = 0; i < 10; i++) {
    const old = await A.findOne({ userId: q.userId });
    const views = history(old.views, incoming);
    const result = await A.updateOne({ _id: old._id, version: old.version }, { $set: { views }, $inc: { version: 1 } });
    if (result.modifiedCount) {
        const newer = incoming.filter(v => !old.views.some(x => x.productId === v.productId && x.at >= v.at));
        if (newer.length)
            await P.updateMany({ _id: { $in: newer.map(v => v.productId) } }, { $inc: { views: 1 } });
        return s.json({ views, recent: views.slice(0, 20) });
    }
} s.status(409).json({ message: 'Retry history merge' }); });
r.delete('/views', async (q, s) => { await A.updateOne({userId:q.userId},{$set:{views:[]},$inc:{version:1}},{upsert:true}); s.json({ok:true,views:[]}); });
r.patch('/', async (q, s) => { const update = {}; if (['system', 'light', 'dark'].includes(q.body.theme))
    update.theme = q.body.theme; for (const key of ['favorites', 'disabled'])
    if (Array.isArray(q.body[key]) && q.body[key].length <= 50 && q.body[key].every(x => typeof x === 'string' && x.length < 100))
        update[key] = q.body[key]; s.json(await A.findOneAndUpdate({ userId: q.userId }, { $set: update }, { upsert: true, new: true })); });
r.get('/recommendations', async (q, s) => { const [a, p, w, o] = await Promise.all([A.findOne({ userId: q.userId }).lean(), P.find().lean(), W.find({ userId: q.userId }).lean(), O.find({ userId: q.userId, createdAt: { $gte: new Date(Date.now() - 2592000000) }, status: { $ne: 'Cancelled' } }).lean()]); const purchases = o.flatMap(x => x.items.map(i => String(i.productId))); const views=a?.views || []; const purchased=new Set(purchases); const continueShopping=views.filter(v=>!purchased.has(v.productId)).slice(0,20); const byId=new Map(p.map(product=>[String(product._id),product])); const resolve=items=>items.map(v=>byId.get(v.productId)).filter(Boolean); s.json({ recommendations: rank(p, { views, wishlist: w.map(x => String(x.productId)), purchases, favorites: a?.favorites }), continueShopping, recentProducts:resolve(views.slice(0,20)), continueProducts:resolve(continueShopping) }); });
module.exports = r;
