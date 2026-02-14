/**
 * Restrict to specific roles
 * @param  {...string} roles - Allowed roles
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error('You do not have permission to perform this action');
    }
    next();
  };
};

/**
 * Check if user owns resource or is admin
 */
export const ownerOrAdmin = (resourceUserId) => {
  return (req, res, next) => {
    if (req.user.role === 'admin' || req.user.id === resourceUserId.toString()) {
      return next();
    }
    res.status(403);
    throw new Error('Not authorized to access this resource');
  };
};