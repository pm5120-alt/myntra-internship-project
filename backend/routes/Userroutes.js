const router = require('express').Router(), User = require('../models/User'), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const attempts = new Map();
router.use((q, s, next) => { const now = Date.now(); for (const [k, v] of attempts)
    if (v.until < now)
        attempts.delete(k); const key = q.ip; const record = attempts.get(key) || { n: 0, until: now + 60000 }; record.n++; attempts.set(key, record); if (record.n > 30)
    return s.status(429).json({ message: 'Wait a minute before retrying' }); next(); });
for (const mode of ['signup', 'login'])
    router.post('/' + mode, async (req, res) => { const { fullName, password } = req.body; const email = String(req.body.email || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || typeof password !== 'string' || password.length < 8 || password.length > 128 || (mode === 'signup' && (!fullName || String(fullName).length > 100)))
        return res.status(400).json({ message: 'Invalid credentials or name (password 8–128 characters)' }); let user; if (mode === 'signup')
        user = await User.create({ fullName, email, password: await bcrypt.hash(password, 12) });
    else {
        user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password))
            return res.status(401).json({ message: 'Invalid credentials' });
    } const data = user.toObject(); delete data.password; res.json({ user: data, token: jwt.sign({}, process.env.JWT_SECRET, { subject: String(user._id), expiresIn: '7d', algorithm: 'HS256' }) }); });
module.exports = router;
