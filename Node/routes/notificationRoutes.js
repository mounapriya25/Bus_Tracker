const express = require("express");
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");

const router = express.Router();

// Add notification
router.post("/", async (req, res) => {
  try {
    const { senderbusId, receiver, message, type } = req.body;
    if (!senderbusId || !message || !type) return res.status(400).json({ error: "Required fields missing" });

    const notification = new Notifications({ senderbusId, receiver, message, type });
    await notification.save();
    res.status(201).json({ message: "Notification added", notificationId: notification._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all notifications
router.get("/", async (req, res) => {
  try {
    const notifications = await Notifications.find().populate("senderbusId", "busNo").populate("receiver", "name studentID");
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
