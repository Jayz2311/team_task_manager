const jwt = require("jsonwebtoken");
const { User, ProjectMember, Project } = require("../db");

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization token missing" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
    const user = await User.findByPk(payload.userId);
    if (!user) {
      return res.status(401).json({ error: "Invalid token" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

const verifyProjectAccess = async (req, res, next) => {
  const projectId = req.params.projectId;
  const project = await Project.findByPk(projectId);
  if (!project) {
    return res.status(404).json({ error: "Project not found" });
  }

  const isMember = await ProjectMember.findOne({
    where: { projectId, userId: req.user.id },
  });

  if (!isMember && req.user.role !== "Admin") {
    return res.status(403).json({ error: "Access denied to this project" });
  }

  req.project = project;
  next();
};

module.exports = {
  authMiddleware,
  requireAdmin,
  verifyProjectAccess,
};
