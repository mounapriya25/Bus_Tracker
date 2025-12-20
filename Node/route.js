const express = require("express");
const rt = express.Router();
const sch = require("./schema.js");
const { resolve } = require("node:path");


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
 rt.get("/", (req, res) => {
  res.send("API is running...");
});
//Notificcations

rt.post("/getNotify",async(req,res)=>{
  const {role}=req.body
  console.log(role,"kkk")
  try{
    let notifications=""
    if(role==="student"){
     notifications= await sch.Notifications.find({recipientType: {$in: ["student", "All"]}}).populate("senderbusId")
    }
    else if(role==="drivers"){
       notifications= await sch.Notifications.find({recipientType: {$in: ["driver", "All"]}}).populate("senderbusId")
    }
    else{
      notifications= await sch.Notifications.find({recipientType: {$in: ["Admin", "All"]}}).populate("senderbusId") 
    }
    console.log(notifications)
    res.json(notifications);
  }
  catch(err){
    console.error("Error fetching notifications for students:",err);
    return res.status(500).json({message:"Internal server error"});
  }});

//edit profile
rt.put("/Editprofile",async(req,res)=>{
  const user=req.body
  console.log(user)

  try{
   
    const resp=await sch.Student.findByIdAndUpdate(user._id,{$set:user},{new:true})
    console.log(resp)
    res.json({message:"success",resp})
  }catch(err){
    res.status(500).json({message:"Internal server error"});
  }
  
})
rt.post("/update-bus", async (req, res) => {
  const { driverId, latitude, longitude } = req.body;
  if (!driverId || !latitude || !longitude)
    return res.status(400).json({ error: "Missing fields" });

  await sch.Location.findOneAndUpdate(
    { driverId },
    { latitude, longitude, updatedAt: Date.now() },
    { upsert: true }
  );

  res.json({ message: "Bus location updated" });
});

rt.get("/location/:driverId", async (req, res) => {
  const { driverId } = req.params;

  if (!driverId) {
    return res.status(400).json({ error: "driverId is required" });
  }

  try {
    const location = await sch.Location.findOne({ driverId });
    if (!location) return res.status(404).json({ error: "Driver location not found" });
    res.json(location);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = rt;
