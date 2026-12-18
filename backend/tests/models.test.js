const { test } = require('node:test'), assert = require('node:assert/strict'), Bag = require('../models/Bag'), Order = require('../models/Order'), Activity = require('../models/Activity'), { N, D, categories, localTransport } = require('../notifications');
test('Cart rejects zero and fractional-independent bound', () => { assert(new Bag({ quantity: 0 }).validateSync()); assert(new Bag({ quantity: 100 }).validateSync()); });
test('Unique constraints declared for cart, history, invoice and devices', () => { for (const Model of [Bag, Order, Activity, N, D])
    assert(Model.schema.indexes().some(([keys, opts]) => opts.unique)); });
test('Every required notification category supported', () => { for (const c of ['order', 'payment', 'shipping', 'delivery', 'price-drop', 'back-in-stock', 'promotion', 'abandoned-cart'])
    assert(categories.includes(c)); });
test('Local notification adapter explicitly labels simulation', async () => { assert.equal((await localTransport.send('test', {})).status, 'local-test'); });
test('Order preserves snapshot fields through model casting', () => { const o = new Order({ items: [{ name: 'Original', brand: 'Brand', price: 12, quantity: 2, size: 'M', color: 'Blue', sku: 'SKU' }] }); assert.equal(o.items[0].name, 'Original'); assert.equal(o.items[0].sku, 'SKU'); });
test('Theme rejects unsupported choices', () => assert(new Activity({ theme: 'unknown' }).validateSync()));
