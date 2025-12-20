const exp=require("express")
const mg=require("mongoose")
const sch=require("./schema.js")
require("dotenv").config()
const rt=require("./route.js")


const http = require("http");
const { Server } = require("socket.io");
const cors=require("cors")
const bodyParser = require('body-parser');        


///

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

// Route files
const studentRoutes = require('./routes/studentRoutes.js');
const driverRoutes = require('./routes/driverRoutes.js');
const busRoutes = require('./routes/busRoutes.js');
const routeRoutes = require('./routes/routeRoutes.js');
const locationRoutes = require('./routes/locationRoutes.js');
const notificationRoutes = require('./routes/notificationRoutes.js');
const settingRoutes = require('./routes/settingRoutes.js');


mg.connect(process.env.MONGOOSEURL,{
    serverSelectionTimeoutMS:5000
}).then(console.log("connected")).catch((err)=>{console.log(err)})
const app=exp()

app.use(helmet());
app.use(exp.json())
app.use(cors())
app.use("/",rt)
 
app.use('/students', studentRoutes);
app.use('/drivers', driverRoutes); // changed to plural for consistency
app.use('/buses', busRoutes);
app.use('/routes', routeRoutes);
app.use('/locations', locationRoutes);
app.use('/notifications', notificationRoutes);
app.use('/settings', settingRoutes);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));	

////socket

const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*", // Allow your React Native client
  },
});


// Socket.IO connection
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  // ✅ Listen for driver emitting location updates
  socket.on("driverLocation", async (data) => {
    try {
      const { driverId, latitude, longitude, speed } = data;

      console.log(`📍 Driver ${driverId} → lat:${latitude}, lon:${longitude}`);

      // Save/update in MongoDB
      await sch.Location.findOneAndUpdate(
        { driverId },
        { latitude, longitude, speed, updatedAt: new Date() },
        { upsert: true, new: true }
      );

      // ✅ Emit to all connected students
      io.emit("driverLocation", { driverId, latitude, longitude, speed });
    } catch (err) {
      console.error("❌ Error updating location:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

const PORT = 8000;

// ✅ Must use `server.listen`, not `app.listen`
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server & Socket.IO running on http://0.0.0.0:${PORT}`);
});
