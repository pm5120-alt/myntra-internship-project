// Expo Router 4 expects the query-string CommonJS object.
const modern = require('query-string-modern');
module.exports = modern.default || modern;
