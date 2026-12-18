const mongoose = require("mongoose");
const ProductSchema = new mongoose.Schema({
    category: { type: String, index: true }, views: { type: Number, default: 0 }, sales: { type: Number, default: 0 }, variants: [{ sku: String, size: String, color: String, stock: { type: Number, min: 0, default: 0 } }],
    name: String,
    brand: String,
    price: Number,
    discount: String,
    description: String,
    sizes: [String],
    images: [String],
}, { timestamps: true });
module.exports = mongoose.model("Product", ProductSchema);
