const express = require('express');
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");


const router = express.Router();

// ---------------- Add New Bus ----------------
router.post('/', async (req, res) => {
  try {
    const { busNo, capacity, routeId, active, startTiming, exitTiming } = req.body;

    // 1️⃣ Check required fields (driverId is NOT required now)
    if (!busNo || !capacity || !routeId || !startTiming || !exitTiming) {
      return res.status(400).json({ 
        error: "busNo, capacity, routeId, startTiming and exitTiming are required" 
      });
    }

    // 2️⃣ Validate route
    const route = await Route.findById(routeId);
    if (!route) return res.status(404).json({ error: "Route not found" });

    // 3️⃣ Check if bus number already exists
    const existingBus = await Bus.findOne({ busNo });
    if (existingBus) return res.status(400).json({ error: "Bus number already exists" });

    // 4️⃣ Create bus WITHOUT driverId
    const newBus = new Bus({
      busNo,
      capacity,
      routeId,
      active: active || false, // default false
      startTiming: new Date(startTiming),
      ExitTiming: new Date(exitTiming)
      // driverId will be filled automatically when a driver registers
    });

    await newBus.save();

    res.status(201).json({
      message: 'Bus created successfully',
      bus: newBus
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
