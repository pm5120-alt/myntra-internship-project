// Metro 0.81 calls image-size synchronously with a buffer or file path.
const fs = require('node:fs');
const { imageSize } = require('image-size-modern');
module.exports = input => imageSize(typeof input === 'string' ? fs.readFileSync(input) : input);
