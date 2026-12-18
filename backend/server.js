const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const userrouter = require("./routes/Userroutes");
const categoryrouter = require("./routes/Categoryroutes");
const productrouter = require("./routes/Productroutes");
const Bagroutes = require("./routes/Bagroutes");
const Wishlistroutes = require("./routes/Wishlistroutes");
const OrderRoutes = require("./routes/OrderRoutes");
const cors = require('cors');
dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
    throw Error('JWT_SECRET must contain at least 32 characters');
const app = express();
app.set("trust proxy", process.env.TRUST_PROXY === "1" ? 1 : false);
app.use('/payment/webhook', express.raw({ type: 'application/json', limit: '16kb' }), require('./routes/PaymentRoutes'));
app.use(express.json({ limit: "64kb" }));
app.use(cors({
    origin(origin, callback) {
        const origins = (process.env.CORS_ORIGINS || 'https://myntra-internship-project.vercel.app,http://localhost:8080,http://127.0.0.1:8080').split(',').map(s => s.trim());
        if (!origin || origins.includes(origin)) return callback(null, true);
        return callback(null, false);
    },
}));
app.get('/health', async (req, res) => {
    try { if (mongoose.connection.readyState !== 1) return res.status(503).json({ status: 'unavailable' });
        await mongoose.connection.db.admin().ping(); return res.json({ status: 'ok', database: 'connected' });
    } catch { return res.status(503).json({ status: 'unavailable' }); }
});
app.get("/", (req, res) => {
    res.send("✅ Myntra backend in working");
});
app.get('/sync', require('./auth'), require('./sync').stream);
app.use('/admin', require('./routes/AdminRoutes'));
app.use((q, s, next) => { s.on('finish', () => { if (q.userId && q.method !== 'GET' && s.statusCode < 400)
    require('./sync').publish(q.userId); }); next(); });
app.use("/activity", require("./routes/ActivityRoutes"));
app.use("/notifications", require("./routes/NotificationRoutes"));
app.use("/user", userrouter);
app.use("/category", categoryrouter);
app.use("/product", productrouter);
app.use("/bag", Bagroutes);
app.use("/wishlist", Wishlistroutes);
app.use("/Order", OrderRoutes);
app.use((err, req, res, next) => res.status(err.status || (err.code === 11000 ? 409 : err.name === 'CastError' || err.name === 'ValidationError' ? 400 : 500)).json({ message: err.status ? err.message : 'Request failed' }));
async function start() { await mongoose.connect(process.env.MONGO_URI); for (const model of Object.values(mongoose.models))
    await model.init(); require('./sync').watch(); let busy = false; setInterval(async () => { if (busy)
    return; busy = true; try {
    await require('./notifications').schedule();
    await require('./notifications').tick(process.env.NOTIFICATION_TRANSPORT==='expo'?require('./push-transport'):undefined);
}
catch (e) {
    console.error(e.message);
}
finally {
    busy = false;
} }, 5000).unref(); const server=app.listen(process.env.PORT || 3000); if(process.env.QA_HOSTED_RUN){const run=process.env.QA_HOSTED_RUN;if(!/^[a-z0-9_]{8,30}$/.test(run))throw Error("Invalid hosted QA run identifier");const child=require("node:child_process").spawn(process.execPath,["--test","tests/workflow.test.js"],{cwd:__dirname,stdio:"inherit",env:{...process.env,TEST_MONGO_URI:process.env.MONGO_URI}});child.on("exit",code=>console.log("HOSTED_QA_RESULT",run,code));} return server; }
if (require.main === module)
    start().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { app, start };
