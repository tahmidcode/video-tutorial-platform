const jwt = require("jsonwebtoken");

/**
 * Middleware that verifies any valid JWT token (Learner or Admin)
 */
const verifyAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. No valid token provided.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.admin = decoded.role === "admin" ? decoded : null;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
};

/**
 * Optional authentication middleware.
 * Attaches req.user when a valid token is present, but never blocks the request.
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
    } catch (error) {
      req.user = null;
    }
  }

  return next();
};

/**
 * Middleware ensuring the authenticated user has the 'admin' role
 */
const verifyAdmin = (req, res, next) => {
  verifyAuth(req, res, () => {
    if (req.user && req.user.role === "admin") {
      return next();
    }
    return res.status(403).json({
      message: "Forbidden: Admin privileges required.",
    });
  });
};

verifyAdmin.verifyAuth = verifyAuth;
verifyAdmin.verifyAdmin = verifyAdmin;
verifyAdmin.optionalAuth = optionalAuth;

module.exports = verifyAdmin;
