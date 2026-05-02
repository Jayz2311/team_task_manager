const express = require("express");
const { body, param, validationResult } = require("express-validator");
const { User, Project, ProjectMember, Task } = require("../db");
const {
  authMiddleware,
  requireAdmin,
  verifyProjectAccess,
} = require("../middleware/auth");

const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.use(authMiddleware);

router.get("/", async (req, res) => {
  try {
    const include = [
      { model: User, as: "owner", attributes: ["id", "name", "email"] },
    ];

    if (req.user.role !== "Admin") {
      include.push({
        model: User,
        as: "members",
        where: { id: req.user.id },
        attributes: [],
        through: { attributes: [] },
      });
    }

    const projects = await Project.findAll({ include });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post(
  "/",
  requireAdmin,
  [
    body("name").trim().notEmpty().withMessage("Project name is required"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("Project description is required"),
    body("dueDate")
      .optional({ nullable: true })
      .isISO8601()
      .withMessage("Due date must be a valid date"),
  ],
  validate,
  async (req, res) => {
    const { name, description, dueDate } = req.body;

    try {
      const project = await Project.create({
        name,
        description,
        dueDate: dueDate || null,
        ownerId: req.user.id,
      });
      await ProjectMember.create({
        projectId: project.id,
        userId: req.user.id,
      });
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.post(
  "/:projectId/team",
  requireAdmin,
  [
    param("projectId").isUUID().withMessage("Invalid project ID"),
    body("email").isEmail().withMessage("Valid email is required"),
  ],
  validate,
  verifyProjectAccess,
  async (req, res) => {
    const { email } = req.body;

    try {
      const member = await User.findOne({ where: { email } });
      if (!member) {
        return res.status(404).json({ error: "User not found" });
      }
      const [assignment] = await ProjectMember.findOrCreate({
        where: { projectId: req.project.id, userId: member.id },
      });
      res.json({
        projectId: req.project.id,
        userId: member.id,
        message: "Member assigned",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.get(
  "/:projectId/tasks",
  authMiddleware,
  [param("projectId").isUUID().withMessage("Invalid project ID")],
  validate,
  verifyProjectAccess,
  async (req, res) => {
    try {
      const tasks = await Task.findAll({
        where: { projectId: req.project.id },
        include: [
          { model: User, as: "assignee", attributes: ["id", "name", "email"] },
        ],
      });
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

router.post(
  "/:projectId/tasks",
  requireAdmin,
  [
    param("projectId").isUUID().withMessage("Invalid project ID"),
    body("title").trim().notEmpty().withMessage("Task title is required"),
    body("description")
      .trim()
      .notEmpty()
      .withMessage("Task description is required"),
    body("dueDate")
      .optional({ nullable: true })
      .isISO8601()
      .withMessage("Due date must be a valid date"),
    body("assigneeEmail")
      .optional({ nullable: true })
      .isEmail()
      .withMessage("Assignee email must be valid"),
  ],
  validate,
  verifyProjectAccess,
  async (req, res) => {
    const { title, description, dueDate, assigneeEmail } = req.body;

    try {
      let assignee = null;
      if (assigneeEmail) {
        assignee = await User.findOne({ where: { email: assigneeEmail } });
        if (!assignee) {
          return res.status(404).json({ error: "Assignee not found" });
        }
      }

      const task = await Task.create({
        title,
        description,
        dueDate: dueDate || null,
        projectId: req.project.id,
        assigneeId: assignee ? assignee.id : null,
        createdBy: req.user.id,
      });
      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

module.exports = router;
