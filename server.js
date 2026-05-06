const express = require("express");
const mongoose = require("mongoose");
const fetch = require("node-fetch");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

mongoose.connect(process.env.MONGO_URI);

const Log = mongoose.model("Log", {
  ip:String, city:String, country:String, lat:Number, lon:Number, device:String, time:Date
});

app.get("/track", async (req,res)=>{
 const ip=req.headers["x-forwarded-for"]||req.socket.remoteAddress;
 try{
  const r=await fetch(`https://ipapi.co/${ip}/json/`);
  const d=await r.json();
  await Log.create({
    ip, city:d.city, country:d.country_name,
    lat:d.latitude, lon:d.longitude,
    device:req.headers["user-agent"], time:new Date()
  });
 }catch{}
 res.sendStatus(200);
});

app.get("/api/logs", async (req,res)=>{
 const data=await Log.find().sort({time:-1}).limit(200);
 res.json(data);
});

app.listen(3000,()=>console.log("Running"));
