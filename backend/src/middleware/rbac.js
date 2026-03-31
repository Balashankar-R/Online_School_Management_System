export function rbac(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (!allowedRoles.includes(req.user.role) && req.user.role !== "Admin") {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    return next();
  };
}

