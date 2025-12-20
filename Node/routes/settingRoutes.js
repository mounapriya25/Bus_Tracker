const express = require("express");
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");

const auth = require("../middleware/auth"); // <-- import auth
const router = express.Router();

// Helper to convert boolean to "on"/"off"
const boolToEnum = (val) => (val === true ? "on" : "off");

// ---------------- Create/Update Settings ----------------
router.post("/", auth, async (req, res) => {
  try {
    const { pushNotifications, arrivalAlerts, delayNotifications, voiceAssist } = req.body;

    const studentId = req.studentId; // automatically from JWT

    // Check if student exists
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ error: "Student not found" });

    const newSettingsData = {
      pushNotifications: pushNotifications !== undefined ? boolToEnum(pushNotifications) : undefined,
      arrivalAlerts: arrivalAlerts !== undefined ? boolToEnum(arrivalAlerts) : undefined,
      delayNotifications: delayNotifications !== undefined ? boolToEnum(delayNotifications) : undefined,
      voiceAssist: voiceAssist !== undefined ? boolToEnum(voiceAssist) : undefined,
    };

    let settings = await Settings.findOne({ studentId });
    if (settings) {
      Object.keys(newSettingsData).forEach((key) => {
        if (newSettingsData[key] !== undefined) settings[key] = newSettingsData[key];
      });
      await settings.save();
      return res.json({ message: "Settings updated successfully", settings });
    }

    settings = new Settings({ studentId, ...newSettingsData });
    await settings.save();
    res.status(201).json({ message: "Settings created successfully", settings });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------- Get Settings ----------------
router.get("/", auth, async (req, res) => {
  try {
    const settings = await Settings.findOne({ studentId: req.studentId });
    if (!settings) return res.status(404).json({ error: "Settings not found" });

    res.json({
      pushNotifications: settings.pushNotifications === "on",
      arrivalAlerts: settings.arrivalAlerts === "on",
      delayNotifications: settings.delayNotifications === "on",
      voiceAssist: settings.voiceAssist === "on",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------- Delete Settings ----------------
router.delete("/", auth, async (req, res) => {
  try {
    const settings = await Settings.findOneAndDelete({ studentId: req.studentId });
    if (!settings) return res.status(404).json({ error: "Settings not found" });
    res.json({ message: "Settings deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
