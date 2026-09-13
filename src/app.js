import express from "express";
import dotenv from "dotenv";
import router from "./routes/authRoutes.js";
import accountRouter from "./routes/accountRoutes.js";
import cookieParser from "cookie-parser";
import transactionRouter from "./routes/transactionRoutes.js";
dotenv.config()

const app = express()
app.use(express.json())
app.use(cookieParser())
app.get('/', (req, res) => {
  res.send('Welcome to the Banking API');
})
app.use('/api/auth', router)
app.use('/api/accounts', accountRouter)
app.use('/api/transactions', transactionRouter)




export default app