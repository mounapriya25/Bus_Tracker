const exp=require("express")
const mg=require("mongoose")
const sch=require("./schema.js")
require("dotenv").config()
const rt=require("./route.js")

const cors=require("cors")
const bodyParser = require('body-parser');        

mg.connect(process.env.MONGOOSEURL,{
    serverSelectionTimeoutMS:5000
}).then(console.log("connected")).catch((err)=>{console.log(err)})
const app=exp()
app.use(exp.json())
app.use(cors())
app.use("/",rt)



const PORT = 8000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started on http://0.0.0.0:${PORT}`);
});