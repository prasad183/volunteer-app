import express from "express";
import { body, query, validationResult } from "express-validator";

import Shift from "../../models/shiftModel.js";
import auth from "../../middleware/authMiddleware.js";

const router = express.Router();

const validateCheckIn = [
  body("volunteerId")
    .exists({ checkFalsy: true })
    .withMessage("volunteerId is required")
    .bail()
    .isString()
    .withMessage("volunteerId must be a string"),
  body("eventId")
    .optional({ nullable: true })
    .isString()
    .withMessage("eventId must be a string"),
];

const validateStartBreak = [
  body("volunteerId")
    .exists({ checkFalsy: true })
    .withMessage("volunteerId is required")
    .bail()
    .isString()
    .withMessage("volunteerId must be a string"),
  body("breakType")
    .optional({ nullable: true })
    .isString()
    .withMessage("breakType must be a string"),
];

const validateVolunteerQuery = [
  query("volunteerId")
    .exists({ checkFalsy: true })
    .withMessage("volunteerId is required")
    .bail()
    .isString()
    .withMessage("volunteerId must be a string"),
];

const validateHistoryQuery = [
  ...validateVolunteerQuery,
  query("from")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("from must be a valid ISO date")
    .toDate(),
  query("to")
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("to must be a valid ISO date")
    .toDate(),
  query("page")
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage("page must be a positive integer")
    .toInt(),
  query("limit")
    .optional({ nullable: true })
    .isInt({ min: 1, max: 100 })
    .withMessage("limit must be between 1 and 100")
    .toInt(),
];

router.post("/checkin", auth(), validateCheckIn, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { volunteerId, eventId } = req.body;

  try {
    const activeShift = await Shift.findOne({
      volunteer: volunteerId,
      checkOutAt: null,
      status: { $in: ["active", "on_break"] }
    });

    if (activeShift) {
      return res.status(409).json({ error: "Active shift exists" });
    }

    const shiftData = {
      volunteer: volunteerId,
      checkInAt: new Date(),
      status: "active"
    };

    if (eventId) {
      shiftData.event = eventId;
    }

    const shift = await Shift.create(shiftData);

    return res.status(201).json(shift);
  } catch (error) {
    console.error("Shift check-in error:", error);
    return res.status(500).json({ error: "Failed to create shift" });
  }
});

router.post("/start-break", auth(), validateStartBreak, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { volunteerId, breakType } = req.body;

  try {
    const shift = await Shift.findOne({
      volunteer: volunteerId,
      checkOutAt: null
    }).sort({ checkInAt: -1 });

    if (!shift) {
      return res.status(404).json({ error: "No active shift" });
    }

    const lastBreak = shift.breaks[shift.breaks.length - 1];

    if (shift.status === "on_break" || (lastBreak && lastBreak.end == null)) {
      return res.status(409).json({ error: "Already on break" });
    }

    shift.breaks.push({ type: breakType || null, start: new Date(), end: null });
    shift.status = "on_break";

    await shift.save();

    return res.status(200).json(shift);
  } catch (error) {
    console.error("Shift start break error:", error);
    return res.status(500).json({ error: "Failed to start break" });
  }
});

router.post("/end-break", auth(), validateStartBreak, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { volunteerId } = req.body;

  try {
    const shift = await Shift.findOne({
      volunteer: volunteerId,
      status: "on_break",
      "breaks.end": null
    }).sort({ checkInAt: -1 });

    if (!shift || shift.breaks.length === 0) {
      return res.status(409).json({ error: "No open break" });
    }

    const lastBreak = shift.breaks[shift.breaks.length - 1];

    if (!lastBreak || lastBreak.end != null) {
      return res.status(409).json({ error: "No open break" });
    }

    lastBreak.end = new Date();
    if (lastBreak.start) {
      const durationMs = lastBreak.end.getTime() - new Date(lastBreak.start).getTime();
      lastBreak.durationSeconds = Math.max(0, Math.round(durationMs / 1000));
    }
    shift.status = "active";

    await shift.save();

    return res.status(200).json(shift);
  } catch (error) {
    console.error("Shift end break error:", error);
    return res.status(500).json({ error: "Failed to end break" });
  }
});

router.post("/checkout", auth(), validateStartBreak, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { volunteerId } = req.body;

  try {
    const shift = await Shift.findOne({
      volunteer: volunteerId,
      checkOutAt: null
    }).sort({ checkInAt: -1 });

    if (!shift) {
      return res.status(404).json({ error: "No active shift" });
    }

    const lastBreak = shift.breaks[shift.breaks.length - 1];

    if (lastBreak && lastBreak.end == null) {
      return res.status(409).json({ error: "End break before checkout" });
    }

    shift.checkOutAt = new Date();
    shift.status = "completed";

    await shift.save();

    return res.status(200).json(shift);
  } catch (error) {
    console.error("Shift checkout error:", error);
    return res.status(500).json({ error: "Failed to checkout" });
  }
});

router.get("/today", auth(), validateVolunteerQuery, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { volunteerId } = req.query;

  try {
    const now = new Date();
    const start = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      0,
      0,
      0,
      0
    ));
    const end = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      23,
      59,
      59,
      999
    ));

    const shift = await Shift.findOne({
      volunteer: volunteerId,
      checkInAt: { $gte: start, $lte: end }
    }).sort({ checkInAt: -1 });

    return res.status(200).json({ shift });
  } catch (error) {
    console.error("Shift today fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch today's shift" });
  }
});

router.get("/history", auth(), validateHistoryQuery, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const volunteerId = req.query.volunteerId;
  const from = req.query.from instanceof Date ? req.query.from : undefined;
  const to = req.query.to instanceof Date ? req.query.to : undefined;
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;

  const filter = { volunteer: volunteerId };

  if (from || to) {
    filter.checkInAt = {};
    if (from) {
      filter.checkInAt.$gte = from;
    }
    if (to) {
      filter.checkInAt.$lte = to;
    }
  }

  try {
    const total = await Shift.countDocuments(filter);
    const pages = total > 0 ? Math.ceil(total / limit) : 0;
    const skip = (page - 1) * limit;

    const items = await Shift.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({ items, page, limit, total, pages });
  } catch (error) {
    console.error("Shift history fetch error:", error);
    return res.status(500).json({ error: "Failed to fetch shift history" });
  }
});

export default router;

