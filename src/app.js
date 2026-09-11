import express from "express";
import dotenv from "dotenv";
import router from "./routes/authRoutes.js";
import accountRouter from "./routes/accountRoutes.js";
import cookieParser from "cookie-parser";

const app = express()
app.use(express.json())
app.use(cookieParser())
app.use('/api/auth', router)
app.use('/api/accounts', accountRouter)


export default app