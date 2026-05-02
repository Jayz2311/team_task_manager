const express = require("express");
const { body, param, validationResult } = require("express-validator");
const { Task } = require("../db");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router.patch(
  "/:taskId/status",
  [
    param("taskId").isUUID().withMessage("Invalid task ID"),
    body("status")
      .isIn(["Todo", "In Progress", "Done"])
      .withMessage("Status must be Todo, In Progress or Done"),
  ],
  validate,
  async (req, res) => {
    const { status } = req.body;

    try {
      const task = await Task.findByPk(req.params.taskId);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }

      if (task.assigneeId !== req.user.id && req.user.role !== "Admin") {
        return res
          .status(403)
          .json({
            error: "Only assigned users or Admin can update task status",
          });
      }

      task.status = status;
      await task.save();
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

module.exports = router;
