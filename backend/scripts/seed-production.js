require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const productsSource = require('../product.json');
const categoriesSource = require('../category.json');

const PRODUCT_IDS = [
  '680b6d18b233cd8deb9da59b',
  '680b6dcfb233cd8deb9da59c',
  '680b6debb233cd8deb9da59d',
  '680b6dfdb233cd8deb9da59e',
];

const PRODUCT_CATEGORIES = ['Men', 'Men', 'Women', 'Men'];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(process.env.MONGO_URI);

  const productObjectIds = PRODUCT_IDS.map((id) => new mongoose.Types.ObjectId(id));

  for (let i = 0; i < productsSource.length; i++) {
    const base = productsSource[i];
    const _id = productObjectIds[i];
    const category = PRODUCT_CATEGORIES[i] || 'Men';
    const sizes = Array.isArray(base.sizes) && base.sizes.length ? base.sizes : ['M'];
    const variants = sizes.map((size) => ({
      sku: `MYN-${base.id || i + 1}-${size}`,
      size,
      color: 'Default',
      stock: 25,
    }));

    await Product.updateOne(
      { _id },
      {
        $set: {
          name: base.name,
          brand: base.brand,
          price: base.price,
          discount: base.discount,
          description: base.description,
          sizes,
          images: base.images,
          category,
          variants,
        },
        $setOnInsert: {
          views: 10 - i,
          sales: 5 - i,
        },
      },
      { upsert: true }
    );
  }

  const categoryProducts = {
    Men: [productObjectIds[0], productObjectIds[1], productObjectIds[3]],
    Women: [productObjectIds[2]],
    Kids: [productObjectIds[0], productObjectIds[3]],
    Beauty: [productObjectIds[2]],
  };

  for (const cat of categoriesSource) {
    await Category.updateOne(
      { name: cat.name },
      {
        $set: {
          name: cat.name,
          subcategory: cat.subcategory,
          image: cat.image,
          productId: categoryProducts[cat.name] || [productObjectIds[0]],
        },
      },
      { upsert: true }
    );
  }

  console.log(`Seeded ${productsSource.length} products and ${categoriesSource.length} categories.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
