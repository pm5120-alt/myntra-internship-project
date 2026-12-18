const mongoose = require('mongoose');
const schema = new mongoose.Schema({ userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }, productId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' }, }, { timestamps: true });
schema.index({ userId: 1, productId: 1 }, { unique: true });
module.exports = mongoose.model('Wishlist', schema);
