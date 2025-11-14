
const express = require("express");
const router = express.Router();
const Task = require("../Models/task");
const { authMiddleware, adminMiddleware } = require("../middlewares/authmiddleware");

router.use(authMiddleware, adminMiddleware);

// Admin can see all tasks with pagination and search
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const skip = (page - 1) * limit;

    // Build search query
    const searchQuery = search ? {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { "owner.name": { $regex: search, $options: "i" } }
      ]
    } : {};

    const tasks = await Task.find(searchQuery)
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments(searchQuery);
    const pages = Math.ceil(total / limit);

    res.json({
      tasks,
      pagination: {
        page,
        pages,
        total,
        limit
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single task by ID (admin)
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("owner", "name email");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update any task (admin)
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate("owner", "name email");
    
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// Admin can delete any task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

module.exports = router;
