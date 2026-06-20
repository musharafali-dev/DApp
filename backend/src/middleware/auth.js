const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await User.findOne({ walletAddress: decoded.walletAddress });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Access denied. Account has been suspended.' });
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const ROLE_PERMISSIONS = {
  'super-admin': [
    'manage_users',
    'manage_products',
    'resolve_disputes',
    'verify_sellers',
    'manage_governance',
    'pause_contracts',
    'view_security_logs'
  ],
  'admin': [
    'manage_users',
    'manage_products',
    'resolve_disputes',
    'verify_sellers',
    'view_security_logs'
  ],
  'moderator': [
    'manage_products',
    'resolve_disputes',
    'view_security_logs'
  ]
};

const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const roles = req.user.roles || [];
    const hasRole = roles.some(role => allowedRoles.includes(role));
    if (!hasRole) {
      return res.status(403).json({ error: `Access denied. Unauthorized. Requires one of: ${allowedRoles.join(', ')}` });
    }
    next();
  };
};

const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const roles = req.user.roles || [];
    const userPermissions = new Set();
    roles.forEach(role => {
      const perms = ROLE_PERMISSIONS[role] || [];
      perms.forEach(p => userPermissions.add(p));
    });

    if (!userPermissions.has(requiredPermission)) {
      return res.status(403).json({ 
        error: `Access denied. Action requires permission: ${requiredPermission}` 
      });
    }
    next();
  };
};

module.exports = auth;
module.exports.checkRole = checkRole;
module.exports.checkPermission = checkPermission;
module.exports.ROLE_PERMISSIONS = ROLE_PERMISSIONS;
