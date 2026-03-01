const jwt = require('jsonwebtoken');
require('dotenv').config();

// TODO(Release): set this to false before production release.
const DISABLE_AUTH_GUARD_FOR_DEBUG = true;

const auth = (req, res, next) => {
  if (DISABLE_AUTH_GUARD_FOR_DEBUG) {
    // TODO(Release): remove debug bypass after login/auth integration is verified.
    req.user = {
      id: '00000000-0000-0000-0000-000000000001',
      openid: 'debug-openid',
      debugBypass: true
    };
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token required.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_default_secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

module.exports = auth;
