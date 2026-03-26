const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Erişim reddedildi. Geçerli bir token bulunamadı.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // adds { userId, isPremium } to req
    next();
  } catch (err) {
    res.status(401).json({ error: 'Geçersiz veya süresi dolmuş token.' });
  }
};

module.exports = authMiddleware;
