import { Router } from "express";
import { z } from "zod";
import { Task } from "../models/Task.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

const taskSchema = z.object({
  title: z.string().min(1).max(140),
  description: z.string().max(2000).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

router.get("/", async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status) filter.status = String(req.query.status);
    const tasks = await Task.find(filter).sort({ updatedAt: -1 });
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const body = taskSchema.parse(req.body);
    const task = await Task.create({ ...body, user: req.userId });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const body = taskSchema.partial().parse(req.body);
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      body,
      { new: true }
    );
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
