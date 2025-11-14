
const express = require("express");
const router = express.Router();
const Task = require("../Models/task");
const { authMiddleware } = require("../middlewares/authmiddleware");

router.use(authMiddleware);

// Get all tasks created by the logged-in user
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.user._id }).populate("owner", "name email");
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single task by ID
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id }).populate("owner", "name email");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create task
router.post("/", async (req, res) => {
  const { title, description, priority, dueDate } = req.body;
  if (!title) return res.status(400).json({ message: "Title required" });
  try {
    const task = new Task({ title, description, priority, dueDate, owner: req.user._id });
    await task.save();
    await task.populate("owner", "name email");
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update task
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Forbidden" });

    task.title = req.body.title ?? task.title;
    task.description = req.body.description ?? task.description;
    task.priority = req.body.priority ?? task.priority;
    task.dueDate = req.body.dueDate ?? task.dueDate;
    if (typeof req.body.completed === "boolean") task.completed = req.body.completed;

    await task.save();
    await task.populate("owner", "name email");
    res.json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Forbidden" });
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
