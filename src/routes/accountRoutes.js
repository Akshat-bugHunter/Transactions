import express from "express"
import { authMiddleware } from "../middleware/authMiddleware.js"
import { createAccount } from "../controllers/accountController.js"

const accountRouter=express.Router()

accountRouter.post("/",authMiddleware,createAccount)

export default accountRouter