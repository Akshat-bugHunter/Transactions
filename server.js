import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import dotenv from "dotenv";
dotenv.config();

connectDB();

app.listen(3000,()=>{
    console.log("server is running at port 3000")
})