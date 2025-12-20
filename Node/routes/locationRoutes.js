const express = require("express");
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");


const router = express.Router();

// Add location
router.post("/", async (req, res) => {
  try {
    const { busId, latitude, longitude, speed } = req.body;
    if (!busId || latitude == null || longitude == null || speed == null) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const location = new Location({ busId, latitude, longitude, speed });
    await location.save();
    res.status(201).json({ message: "Location added", locationId: location._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all locations
router.get("/", async (req, res) => {
  try {
    const locations = await Location.find().populate("busId", "busNo");
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
