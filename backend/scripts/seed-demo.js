require('dotenv').config();
const m = require('mongoose'), P = require('../models/Product'), C = require('../models/Category'), source = require('../product.json');
(async () => { if (!process.env.MONGO_URI?.includes('myntra_demo'))
    throw Error('Use an isolated myntra_demo database for synthetic demo data'); await m.connect(process.env.MONGO_URI); const ids = []; for (let i = 0; i < 60; i++) {
    const base = source[i % source.length];
    const id = new m.Types.ObjectId((i + 1).toString(16).padStart(24, '0'));
    ids.push(id);
    const category = ['Men', 'Women', 'Kids'][i % 3];
    await P.updateOne({ _id: id }, { $set: { ...base, _id: id, name: `[SYNTHETIC ${i + 1}] ${base.name}`, category, images: [], views: i, sales: i % 10, variants: (base.sizes || ['M']).map(size => ({ sku: `DEMO-${i + 1}-${size}`, size, color: 'Default', stock: 10 })) } }, { upsert: true });
} for (const [i, name] of ['Men', 'Women', 'Kids'].entries())
    await C.updateOne({ name }, { $set: { name, subcategory: [], image: '', productId: ids.filter((_, n) => n % 3 === i) } }, { upsert: true }); await m.disconnect(); console.log('60 synthetic local demo products seeded; no images downloaded'); })().catch(e => { console.error(e.message); process.exitCode = 1; });
