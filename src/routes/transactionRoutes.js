import express from "express";
import { authMiddleware, authSystemMiddleware } from "../middleware/authMiddleware.js";
import { createTransaction } from "../controllers/transactionController.js";
import { createInitialFundsTransaction } from "../controllers/transactionController.js";

const transactionRouter = express.Router();

transactionRouter.post("/", authMiddleware, createTransaction);
transactionRouter.post(
  "/initial-funds",
  authSystemMiddleware,
  createInitialFundsTransaction,
);

export default transactionRouter;
