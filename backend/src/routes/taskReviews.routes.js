import express from "express";
import { body, query, validationResult } from "express-validator";

import TaskReview from "../../models/taskReviewModel.js";
import auth from "../../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  auth(),
  body("taskId").isString().notEmpty(),
  body("volunteerId").isString().notEmpty(),
  body("participantName").isString().notEmpty(),
  body("participantPhone").isString().notEmpty(),
  body("rating").isIn(["Excellent", "Good", "Fair", "Poor"]),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      taskId,
      volunteerId,
      participantName,
      participantPhone,
      rating,
      improvements = [],
      comment = "",
      raw
    } = req.body;

    try {
      const doc = await TaskReview.create({
        task: taskId,
        volunteer: volunteerId,
        participantName,
        participantPhone,
        rating,
        improvements,
        comment,
        raw,
        submittedBy: req.user?.id,
        submittedAt: new Date()
      });
      return res.status(201).json(doc);
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          error: "Survey already submitted for this phone for this task"
        });
      }
      console.error("Task review create error:", err);
      return res.status(500).json({ error: err.message });
    }
  }
);

router.get(
  "/status",
  auth(),
  query("taskId").isString().notEmpty(),
  query("participantPhone").isString().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { taskId, participantPhone } = req.query;
    const existing = await TaskReview.findOne({
      task: taskId,
      participantPhone
    });

    return res.json({ exists: !!existing, reviewId: existing?._id || null });
  }
);

router.get(
  "/by-task/:taskId",
  auth(["admin", "coordinator"]),
  async (req, res) => {
    const { taskId } = req.params;
    const items = await TaskReview.find({ task: taskId }).sort({ createdAt: -1 });
    return res.json(items);
  }
);

export default router;


