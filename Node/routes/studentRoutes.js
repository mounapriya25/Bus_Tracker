const express = require('express');
const bcrypt = require('bcrypt');
const {Student,Settings,Notifications,Bus,Location,Driver,Route} = require("../schema.js");

const router = express.Router();

// Utility function to parse time string to Date
function parseTimeToDate(timeStr) {
  if (!timeStr) return null;

  const [time, modifier] = timeStr.split(" ");
  if (!time || !modifier) return null;

  let [hours, minutes] = time.split(":").map(Number);
  if (modifier.toUpperCase() === "PM" && hours !== 12) hours += 12;
  if (modifier.toUpperCase() === "AM" && hours === 12) hours = 0;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, studentID, password, busNo, gender, area, startTiming, exitTiming } = req.body;

    if (!name || !email || !studentID || !password || !busNo || !gender || !area || !startTiming || !exitTiming) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existing = await Student.findOne({ $or: [{ email }, { studentID }] });
    if (existing) return res.status(400).json({ error: 'Email or Student ID already exists' });

    const bus = await Bus.findOne({ busNo });
    if (!bus) return res.status(404).json({ error: 'Bus not found' });

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = new Student({
      name,
      email,
      studentID,
      password: hashedPassword,
      busId: bus._id,
      gender: gender.toLowerCase(),
      area,
      startTiming: parseTimeToDate(startTiming),
      ExitTiming: parseTimeToDate(exitTiming)
    });

    await student.save();

    res.status(201).json({
      message: 'Student registered successfully',
      student
    });

  } catch (err) {
    console.error('Student registration error:', err);
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { studentID, password } = req.body;
    if (!studentID || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const student = await Student.findOne({ studentID }).populate("busId", "busNo");
    if (!student) return res.status(404).json({ error: "Student not found" });

    const validPassword = await bcrypt.compare(password, student.password);
    if (!validPassword) return res.status(401).json({ error: "Invalid credentials" });

    res.json({
      message: "Login successful",
      student
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL STUDENTS
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().populate("busId", "busNo");
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET STUDENT BY ID
router.get("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate("busId", "busNo");
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  }
  catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE STUDENT
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Hash password if updated
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    // Convert timings if provided
    if (updates.startTiming) updates.startTiming = parseTimeToDate(updates.startTiming);
    if (updates.exitTiming) updates.exitTiming = parseTimeToDate(updates.exitTiming);
    if (updates.gender) updates.gender = updates.gender.toLowerCase();

    const student = await Student.findByIdAndUpdate(id, updates, { new: true }).populate("busId", "busNo");
    if (!student) return res.status(404).json({ error: "Student not found" });

    res.json({ message: "Student updated successfully", student });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } 
});

// DELETE STUDENT
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findByIdAndDelete(id);
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  }
  catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
