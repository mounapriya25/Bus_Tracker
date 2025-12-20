const express = require("express");
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");

const router = express.Router();
const bcrypt = require("bcrypt");

router.post("/register", async (req, res) => {
  try {
    const { name, busNo, password, mobileno } = req.body;
    console.log("Input:", req.body);

    if (!name || !busNo || !mobileno || !password) {
      return res.status(400).json({ error: "name, busNo, password, and mobileno are required" });
    }

    const bus = await Bus.findOne({ busNo });
    console.log("Found bus:", bus);

    if (!bus) return res.status(404).json({ error: "Bus not found" });

    const existingDriver = await Driver.findOne({ busId: bus._id });
    if (existingDriver) return res.status(400).json({ error: "Driver already assigned to this bus" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const driver = new Driver({
      name,
      busId: bus._id,
      mobileno,
      password: hashedPassword,
    });

    await driver.save();

    bus.driverId = driver._id;
    await bus.save();

    res.status(201).json({ message: "Driver registered successfully", driver });

  } catch (err) {
    console.error("Driver registration error:", err);
    res.status(500).json({ error: err.message });
  }
});
// ---------------- Driver Login ----------------
router.post("/login", async (req, res) => {
  try {
    const { busNo, password } = req.body;

    if (!busNo || !password) {
      return res.status(400).json({ error: "busNo and password are required" });
    }

    // Find bus and populate driver
    const bus = await Bus.findOne({ busNo }).populate("driverId");
    if (!bus || !bus.driverId) return res.status(404).json({ error: "Driver not found" });
    console.log(bus)
    const driver = bus.driverId;

    if (!driver.password) {
      return res.status(400).json({ error: "Driver password missing. Set a password first." });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, driver.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    res.json({
      message: "Login successful",
      driver
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const drivers = await Driver.find().populate("busId", "busNo");
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate("busId", "busNo");
    if (!driver) return res.status(404).json({ error: "Driver not found" });
    res.json(driver);
  }
  catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // Get updates from request body
    // If password is being updated, hash it
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const driver = await Driver.findByIdAndUpdate(id, updates, { new: true }).populate("busId", "busNo");
    if (!driver) return res.status(404).json({ error: "Driver not found" });
    res.json({ message: "Driver updated successfully", driver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByIdAndDelete(id);
    if (!driver) return res.status(404).json({ error: "Driver not found" });    
    // Also remove driverId from associated bus
    await Bus.findByIdAndUpdate(driver.busId, { $unset: { driverId: "" } });
    res.json({ message: "Driver deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
