const mg=require("mongoose")

const student=mg.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        trim:true,
        unique:true,

    },
    studentID:{
        type:String,
        required:true,
        trim:true,
        unique:true,
        maxlength:[10,"Student ID must contain 10 characters"]//for num max
    },
    password:{
        type:String,
        required:true,
        trim:true
    },
    busId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Bus",
        required:true,
    },
    gender:{
        type:String,
        required:true,
        enum:["male","female","others"],
        trim:true
    },
    area:{
        type:String,
        required:true,
        trim:true,
    },
    startTiming:{
        type:Date,
        required:true,
        default:Date.now
    },
    ExitTiming:{
        type:Date,
        required:true,
        default:Date.now
    },
    settingsId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Settings",
        
    },

})
const Student=mg.model("Student",student)
const driver=mg.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    busId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Bus",
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true,
        trim:true
    },
    mobileno: {
  type: String,
  required: true,
  trim: true,
  match: [/^\d{10}$/, "Mobile number must contain exactly 10 digits"]
},

    settingsId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Settings",
        
    },
    location:{
        type:mg.Schema.Types.ObjectId,
        ref:"Location",
        
    },

})
const Driver=mg.model("Driver",driver)
const setting=mg.Schema({
    theme:{
        type:String,
        enum:["light","dark"],
        trim:true,
        default :"light"
    },
    alert:{
        type:String,
        enum:["on","off"],
        trim:true,
         default :"on"
    },
    voiceAssistance:{
        type:String,
        enum:["on","off"],
        trim:true,
         default :"on"
    },
    studentId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Student",
        required:true,
    }
})
const Settings=mg.model("Settings",setting)
const bus=mg.Schema({
    busNo:{
        type:Number,
        required:true,
        unique:true,
        max:100,
        min:1
    },
    capacity:{
        type:Number,
        required:true,
    },
    
    driverId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Driver",
        
        
    },
    routeId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Route",
        
    },
    active:{
        type:Boolean,
        required:true,
        enum:["yes","no"],
        trim:true
    },

    startTiming:{
        type:Date,
        required:true,
        default:Date.now
    },
    ExitTiming:{
        type:Date,
        required:true,
        default:Date.now
    }
})


const Bus=mg.model("Bus",bus)
const route=mg.Schema({
    routeName:{
        type:String,
        required:true,
        trim:true
    },
    busId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Bus",
        
    },
    stopName:[{
        name:String,
        order:Number,
        latitude:String,
        longitude:Number
    }]
})
const Route=mg.model("Route",route)

const location=mg.Schema({
    driverId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Driver",
        required:true,
        unique:true,
    },
    latitude:{
        type:Number,
        required:true,
        trim:true
    },
    longitude:{
        type:Number,
        required:true,
        trim:true
    },
    speed:{
        type:Number,
        trim:true
    },
    updatedAt:{
        type:Date,
        required:true,
        default:Date.now
    }
})
const Location=mg.model("Location",location)

const notification=mg.Schema({
    senderbusId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Bus",
        required:true,
    },
    title:{
        type:String,
        required:true,
        trim:true
    },
    message:{
        type:String,
        required:true,
        trim:true
    },
    type:{
        type:String,
        enum:["Arrival","Emergency","Delay","Route Change"],
        required:true,
        trim:true
    },
   createdAt:{
        type:Date,
        required:true,
        trim:true,
        default:Date.now
    },
    recieverType: {
    type: String,
    enum: ["All", "Students", "Driver", "Admin"],
    default: "All",
  },
  read: {
    type: Boolean,
    default: false,
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Low",
  },
})
const Notifications=mg.model("Notifications",notification)

const admin=mg.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        trim:true,
        unique:true,

    },
    password:{
        type:String,
        required:true,
        trim:true
    },
    mobileno:{
        type:Number,
        required:true,
        max:[10,"Phone number must contain 10 digits"],
        match: [/^\d{10}$/, "Phone number must contain 10 digits"],
    },
    settingsId:{
        type:mg.Schema.Types.ObjectId,
        ref:"Settings",
        
    },

})
const Admin=mg.model("Admin",admin)

module.exports={Student,Settings,Notifications,Bus,Location,Driver,Route,Admin}

