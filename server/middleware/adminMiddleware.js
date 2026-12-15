// Authorization-only middleware. Assumes `protect` (authMiddleware.js) has
// already run and populated req.user — this middleware never verifies the
// token itself, it only checks the role on an already-authenticated user.
// Mount order in routes must always be: protect, then adminOnly.
const adminOnly = (req, res, next) => {
  if (!req.user) {
    // Defensive check only — this should be unreachable if `protect` runs first.
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Forbidden: admin access required",
    });
  }

  next();
};

export default adminOnly;