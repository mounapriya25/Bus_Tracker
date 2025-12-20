const express = require("express");
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");

const router = express.Router();

// Add route
router.post("/", async (req, res) => {
  try {
    const { routeName, busId, stopName } = req.body;
    if (!routeName) return res.status(400).json({ error: "Route name is required" });

    const route = new Route({ routeName, busId, stopName });
    await route.save();
    res.status(201).json({ message: "Route added", routeId: route._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all routes
router.get("/", async (req, res) => {
  try {
    const routes = await Route.find().populate("busId", "busNo");
    res.json(routes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
