const mongoose = require('mongoose');
const schema = new mongoose.Schema({ userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }, productId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' }, size: String, color: String, sku: { type: String, required: true }, quantity: { type: Number, min: 1, max: 99, required: true }, saved: { type: Boolean, default: false }, quotedPrice: Number, version: { type: Number, default: 0 } }, { timestamps: true });
schema.index({ userId: 1, productId: 1, sku: 1 }, { unique: true });
module.exports = mongoose.model('Bag', schema);
