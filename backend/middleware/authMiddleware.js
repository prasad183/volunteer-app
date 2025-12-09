import jwt from "jsonwebtoken";

const authMiddleware = (roles) => {
  const allowedRoles = Array.isArray(roles)
    ? roles
    : typeof roles === "string"
      ? [roles]
      : [];

  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Token format invalid" });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: "Server configuration error" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (allowedRoles.length > 0) {
        const userRole = decoded?.role;
        if (!userRole || !allowedRoles.includes(userRole)) {
          return res.status(403).json({ error: "Forbidden" });
        }
      }

      next();
    } catch (error) {
      res.status(401).json({ error: "Invalid or expired token" });
    }
  };
};

export default authMiddleware;
