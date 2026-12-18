// Explicit local migration. Original products have no stock: defaults are zero, never invented inventory.
require('dotenv').config();
const m = require('mongoose'), P = require('../models/Product'), C = require('../models/Category');
(async () => { await m.connect(process.env.MONGO_URI); const categories = await C.find(); for (const p of await P.find()) {
    if (!p.variants.length)
        p.variants = p.sizes.map(size => ({ sku: `${p._id}-${size}`, size, color: 'default', stock: 0 }));
    p.category = categories.find(c => c.productId.some(id => String(id) === String(p._id)))?.name || 'Uncategorized';
    await p.save();
} await m.disconnect(); })().catch(e => { console.error(e); process.exitCode = 1; });
