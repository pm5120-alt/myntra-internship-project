const m = require('mongoose');
const s = new m.Schema({ userId: { type: m.Schema.Types.ObjectId, required: true, index: true }, invoice: { type: String, unique: true }, date: String, status: { type: String, default: 'Processing' }, items: [{ productId: { type: m.Schema.Types.ObjectId, ref: 'Product' }, name: String, brand: String, images: [String], sku: String, size: String, color: String, price: Number, quantity: Number }], total: Number, shippingAddress: String, paymentMethod: String, paymentStatus: { type: String, default: 'pending' }, tracking: { timeline: [{ status: String, timestamp: String }] }, requestKey: String }, { timestamps: true });
s.index({ userId: 1, requestKey: 1 }, { unique: true });
s.index({ userId: 1, createdAt: -1, status: 1, paymentMethod: 1 });
module.exports = m.model('Order', s);
