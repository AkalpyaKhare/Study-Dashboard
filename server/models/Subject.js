import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  color: { type: String, default: "#8b7cff" },
  targetHours: { type: Number, default: 10, min: 0 }
}, { timestamps: true });

export default mongoose.model("Subject", subjectSchema);
