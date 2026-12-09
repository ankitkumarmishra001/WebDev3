const express = require("express");
const User = require("../models/User");
const verifyToken = require("../middleware/auth");
const authorizeRoles = require("../middleware/role");

const router = express.Router();

router.use(verifyToken, authorizeRoles("admin"));

router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json({ message: "User deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete user", error: err.message });
  }
});

module.exports = router;
