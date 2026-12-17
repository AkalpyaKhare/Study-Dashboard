import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  durationMinutes: { type: Number, required: true, min: 1 },
  note: { type: String, default: "" },
  studiedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("StudySession", sessionSchema);
