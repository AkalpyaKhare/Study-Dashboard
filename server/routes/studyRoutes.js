import { Router } from "express";
import Subject from "../models/Subject.js";
import Task from "../models/Task.js";
import StudySession from "../models/StudySession.js";

const router = Router();

// Subjects
router.get("/subjects", async (req, res) => {
  try { res.json(await Subject.find({}).sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/subjects", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ message: "Subject name is required" });
    const subject = await Subject.create({
      name, color: req.body.color || "#8b7cff",
      targetHours: Number(req.body.targetHours) || 10
    });
    res.status(201).json(subject);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/subjects/:id", async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id });
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    await Task.updateMany({ subject: subject._id }, { $set: { subject: null } });
    await StudySession.deleteMany({ subject: subject._id });
    res.json({ message: "Subject deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Tasks
router.get("/tasks", async (req, res) => {
  try { res.json(await Task.find({}).populate("subject", "name color").sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/tasks", async (req, res) => {
  try {
    const title = req.body.title?.trim();
    if (!title) return res.status(400).json({ message: "Task title is required" });
    const task = await Task.create({
      title, subject: req.body.subject || null,
      dueDate: req.body.dueDate || null, priority: req.body.priority || "medium"
    });
    res.status(201).json(await task.populate("subject", "name color"));
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.patch("/tasks/:id", async (req, res) => {
  try {
    const allowed = {};
    for (const key of ["title", "completed", "priority", "dueDate", "subject"])
      if (key in req.body) allowed[key] = req.body[key];
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id }, { $set: allowed },
      { new: true, runValidators: true }
    ).populate("subject", "name color");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Study sessions
router.get("/sessions", async (req, res) => {
  try {
    const sessions = await StudySession.find({})
      .populate("subject", "name color").sort({ studiedAt: -1 }).limit(100);
    res.json(sessions);
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.post("/sessions", async (req, res) => {
  try {
    const durationMinutes = Number(req.body.durationMinutes);
    if (!req.body.subject || !Number.isFinite(durationMinutes) || durationMinutes < 1)
      return res.status(400).json({ message: "Choose a subject and enter valid minutes" });
    const subject = await Subject.findById(req.body.subject);
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    const session = await StudySession.create({
      subject: subject._id, durationMinutes,
      note: req.body.note || "", studiedAt: req.body.studiedAt || new Date()
    });
    res.status(201).json(await session.populate("subject", "name color"));
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Dashboard summary
router.get("/dashboard", async (req, res) => {
  try {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const weekStart = new Date(start); weekStart.setDate(start.getDate() - 6);
    const [subjects, tasks, sessions] = await Promise.all([
      Subject.find({}),
      Task.find({}),
      StudySession.find({ studiedAt: { $gte: weekStart } }).populate("subject", "name color")
    ]);
    const todayMinutes = sessions.filter(s => new Date(s.studiedAt) >= start)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const weekMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const weekly = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(weekStart); day.setDate(weekStart.getDate() + i);
      const key = day.toDateString();
      const minutes = sessions.filter(s => new Date(s.studiedAt).toDateString() === key)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      return { day: day.toLocaleDateString("en", { weekday: "short" }), minutes };
    });
    res.json({
      subjectCount: subjects.length,
      pendingTasks: tasks.filter(t => !t.completed).length,
      completedTasks: tasks.filter(t => t.completed).length,
      todayMinutes, weekMinutes, weekly
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

export default router;
