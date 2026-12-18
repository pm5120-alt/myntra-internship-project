// LOCAL simulator: prints a signature; never sends a request or performs a payment.
const fs = require('node:fs'), crypto = require('node:crypto');
if (!process.env.PAYMENT_WEBHOOK_SECRET)
    throw Error('Set local PAYMENT_WEBHOOK_SECRET');
const raw = fs.readFileSync(process.argv[2]);
console.log(crypto.createHmac('sha256', process.env.PAYMENT_WEBHOOK_SECRET).update(raw).digest('hex'));
