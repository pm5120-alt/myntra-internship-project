const r = require('express').Router(), { N, D, categories } = require('../notifications');
r.use(require('../auth'));
r.get('/', async (q, s) => s.json(await N.find({ userId: q.userId }).sort({ createdAt: -1 }).limit(100)));
r.get('/unread', async (q,s) => s.json({count:await N.countDocuments({userId:q.userId,readAt:null})}));
r.patch('/read-all', async(q,s)=>{await N.updateMany({userId:q.userId,readAt:null},{$set:{readAt:new Date()}});s.json({ok:true});});
r.patch('/:id/read', async(q,s)=>{const n=await N.findOneAndUpdate({_id:q.params.id,userId:q.userId},{$set:{readAt:new Date()}},{new:true});if(!n)return s.sendStatus(404);s.json(n);});
r.get('/categories' , (q, s) => s.json(categories));
r.post('/devices', async (q, s) => { if (typeof q.body.token !== 'string' || !/^(?:ExponentPushToken|ExpoPushToken)\[[\w-]+\]$/.test(q.body.token))
    return s.status(400).json({ message: 'Invalid Expo token' }); const d = await D.findOne({ token: q.body.token }); if (d && String(d.userId) !== q.userId)
    return s.sendStatus(409); s.json(await D.findOneAndUpdate({ token: q.body.token }, { $set: { userId: q.userId } }, { upsert: true, new: true })); });
r.delete('/devices', async (q, s) => { await D.deleteOne({ userId: q.userId, token: q.body.token }); s.json({ ok: true }); });
module.exports = r;
