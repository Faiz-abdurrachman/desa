const jwt = require('jsonwebtoken');

function verifyJwtToken(token, secret) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, secret, (error, decoded) => {
      if (error) {
        return reject(error);
      }

      return resolve(decoded);
    });
  });
}

async function authenticateToken(req, res, next) {
  try {
    const authHeader = (req.headers.authorization || '').trim();
    const [scheme, token, extraPart] = authHeader.split(/\s+/);

    if (scheme !== 'Bearer' || !token || extraPart) {
      return res.status(401).json({ message: 'Access token is required' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'JWT_SECRET is not configured' });
    }

    const decoded = await verifyJwtToken(token, process.env.JWT_SECRET);

    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(403).json({
      message: 'Invalid or expired token',
    });
  }
}

function authorizeRoles(...roles) {
  return function (req, res, next) {
    const userRole = req.user && req.user.role;

    if (!roles.includes(userRole)) {
      return res.status(403).json({ message: 'Forbidden: role is not allowed' });
    }

    return next();
  };
}

module.exports = {
  authenticateToken,
  authorizeRoles,
};
