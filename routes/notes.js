const express = require("express");
const Note = require("../models/Note");
const verifyToken = require("../middleware/auth");
const authorizeRoles = require("../middleware/role");
const appEvents = require("../utils/events");

const router = express.Router();

router.use(verifyToken);

router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: 1 });
    return res.json(notes);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch notes", error: err.message });
  }
});

router.get("/all", authorizeRoles("admin"), async (req, res) => {
  try {
    const notes = await Note.find().populate("owner", "username email role");
    return res.json(notes);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch all notes", error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }
    return res.json(note);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch note", error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id
    });

    appEvents.emit("note:created", note);
    return res.status(201).json(note);
  } catch (err) {
    return res.status(500).json({ message: "Failed to create note", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { title, content } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();
    appEvents.emit("note:updated", note);
    return res.json(note);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update note", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }
    if (note.owner.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    await note.deleteOne();
    appEvents.emit("note:deleted", req.params.id);
    return res.json({ message: "Note deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete note", error: err.message });
  }
});

module.exports = router;
