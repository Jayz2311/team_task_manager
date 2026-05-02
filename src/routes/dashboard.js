const express = require("express");
const { Op } = require("sequelize");
const { Task, ProjectMember, Project } = require("../db");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  try {
    let projectIds = [];

    if (req.user.role === "Admin") {
      const projects = await Project.findAll({ attributes: ["id"] });
      projectIds = projects.map((project) => project.id);
    } else {
      const memberships = await ProjectMember.findAll({
        where: { userId: req.user.id },
        attributes: ["projectId"],
      });
      projectIds = memberships.map((m) => m.projectId);
    }

    const tasks = await Task.findAll({
      where: { projectId: projectIds.length ? projectIds : null },
    });

    const statusCounts = tasks.reduce((acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1;
      return acc;
    }, {});

    const overdueTasks = tasks.filter(
      (task) => task.dueDate && new Date(task.dueDate) < new Date(),
    );

    res.json({
      totalTasks: tasks.length,
      statusCounts,
      overdueCount: overdueTasks.length,
      overdueTasks: overdueTasks.slice(0, 10),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
