import mongoose from "mongoose";

import { formatDocumentDates } from "../utils/dateHelpers.js";

const taskReviewSchema = new mongoose.Schema(
  {
    task: {
      type: String,
      required: true,
      index: true
    },
    volunteer: {
      type: String,
      required: true,
      index: true
    },
    participantName: { type: String, required: true },
    participantPhone: { type: String, required: true, index: true },
    rating: {
      type: String,
      enum: ["Excellent", "Good", "Fair", "Poor"],
      required: true
    },
    improvements: {
      type: [String],
      default: []
    },
    comment: { type: String },
    raw: { type: Object },
    submittedBy: {
      type: String
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

taskReviewSchema.index(
  { task: 1, participantPhone: 1 },
  { unique: true }
);

taskReviewSchema.set("toJSON", {
  transform(_doc, ret) {
    return formatDocumentDates(ret);
  }
});

const TaskReview = mongoose.model("TaskReview", taskReviewSchema);

export default TaskReview;


