import dotenv from "dotenv";
import mongoose from "mongoose";

import Shift from "../models/shiftModel.js";
import { toISTISOString } from "../utils/dateHelpers.js";

dotenv.config();

const run = async () => {
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not set. Please update backend/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const shifts = await Shift.find({});
    console.log(`🔄 Updating ${shifts.length} shift documents...`);

    for (const shift of shifts) {
      let dirty = false;

      if (shift.checkInAt) {
        const istValue = toISTISOString(shift.checkInAt);
        if (shift.checkInAtIST !== istValue) {
          shift.checkInAtIST = istValue;
          dirty = true;
        }
      }

      if (shift.checkOutAt) {
        const istValue = toISTISOString(shift.checkOutAt);
        if (shift.checkOutAtIST !== istValue) {
          shift.checkOutAtIST = istValue;
          dirty = true;
        }
      }

      if (Array.isArray(shift.breaks) && shift.breaks.length > 0) {
        let breaksDirty = false;
        shift.breaks.forEach((brk) => {
          if (brk.start) {
            const istValue = toISTISOString(brk.start);
            if (brk.startIST !== istValue) {
              brk.startIST = istValue;
              breaksDirty = true;
            }
          }
          if (brk.end) {
            const istValue = toISTISOString(brk.end);
            if (brk.endIST !== istValue) {
              brk.endIST = istValue;
              breaksDirty = true;
            }
          }
        });
        if (breaksDirty) {
          shift.markModified("breaks");
          dirty = true;
        }
      }

      if (dirty) {
        await shift.save();
      }
    }

    console.log("✅ IST migration completed");
  } catch (error) {
    console.error("❌ Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

run();


