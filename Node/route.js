const express = require("express");
const rt = express.Router();
const sch = require("./schema.js");

// At the time of sign-in, set default settings
rt.post("/getsettings", async (req, res) => {
  console.log("Received body:", req.body);

  if (!req.body || !req.body.user) {
    return res.status(400).json({ message: "User identifier is required" });
  }

  try {
    // Correct method: findOne
    const us = await sch.Student.findOne({ email: req.body.user })
      .populate('settingsId')
      .populate('busId');

    if (!us) {
      return res.status(404).json({ error: "User not found" });
    }

    console.log("Fetched user:", us);
    res.json({ message: "success", user: us });
  } catch (err) {
    console.error("Error fetching settings:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = rt;
