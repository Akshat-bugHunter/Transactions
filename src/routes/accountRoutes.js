import express from "express"
import { authMiddleware } from "../middleware/authMiddleware.js"
import { createAccount,getUserAccounts,getAccountBalance } from "../controllers/accountController.js"

const accountRouter=express.Router()

accountRouter.post("/",authMiddleware,createAccount)

accountRouter.get("/",authMiddleware,getUserAccounts)

accountRouter.get("/balance/:accountId",authMiddleware,getAccountBalance)

export default accountRouter