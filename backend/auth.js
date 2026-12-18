const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => { try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '');
    const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = claims.sub;
    req.authExpires = claims.exp * 1000;
    next();
}
catch {
    res.status(401).json({ message: 'Authentication required' });
} };
