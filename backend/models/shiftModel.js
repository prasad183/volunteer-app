import mongoose from "mongoose";

import { formatDocumentDates, toISTISOString } from "../utils/dateHelpers.js";

const breakSchema = new mongoose.Schema(
  {
    type: { type: String, default: null },
    start: { type: Date, required: true },
    end: { type: Date, default: null },
    durationSeconds: { type: Number, default: null },
    startIST: { type: String, default: null },
    endIST: { type: String, default: null }
  },
  { _id: false }
);

const shiftSchema = new mongoose.Schema(
  {
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Volunteer",
      required: true,
      index: true
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      index: true
    },
    checkInAt: { type: Date, required: true },
    checkOutAt: {
      type: Date,
      default: null,
      validate: {
        validator(value) {
          return value == null || value >= this.checkInAt;
        },
        message: "checkOutAt cannot be earlier than checkInAt"
      }
    },
    breaks: { type: [breakSchema], default: [] },
    checkInAtIST: { type: String, default: null },
    checkOutAtIST: { type: String, default: null },
    status: {
      type: String,
      enum: ["active", "on_break", "completed"],
      default: "active",
      index: true
    }
  },
  { timestamps: true }
);

shiftSchema.index({ volunteer: 1, event: 1, createdAt: -1 });

shiftSchema.pre("save", function (next) {
  if (this.checkInAt) {
    const istValue = toISTISOString(this.checkInAt);
    if (this.checkInAtIST !== istValue) {
      this.checkInAtIST = istValue;
      this.markModified("checkInAtIST");
    }
  }
  if (this.checkOutAt) {
    const istValue = toISTISOString(this.checkOutAt);
    if (this.checkOutAtIST !== istValue) {
      this.checkOutAtIST = istValue;
      this.markModified("checkOutAtIST");
    }
  }
  if (Array.isArray(this.breaks)) {
    let breaksModified = false;
    this.breaks.forEach((brk) => {
      if (brk.start) {
        const istValue = toISTISOString(brk.start);
        if (brk.startIST !== istValue) {
          brk.startIST = istValue;
          breaksModified = true;
        }
      }
      if (brk.end) {
        const istValue = toISTISOString(brk.end);
        if (brk.endIST !== istValue) {
          brk.endIST = istValue;
          breaksModified = true;
        }
      }
    });
    if (breaksModified) {
      this.markModified("breaks");
    }
  }
  next();
});

shiftSchema.set("toJSON", {
  transform(_doc, ret) {
    return formatDocumentDates(ret);
  }
});

const Shift = mongoose.model("Shift", shiftSchema);

export default Shift;


