const m = require('mongoose');
const s = new m.Schema({ userId: { type: m.Schema.Types.ObjectId, unique: true, required: true }, views: [{ _id: false, productId: String, at: Number }], theme: { type: String, enum: ['system', 'light', 'dark'], default: 'system' }, favorites: [String], disabled: [String], version: { type: Number, default: 0 } }, { timestamps: true });
module.exports = m.model('Activity', s);
