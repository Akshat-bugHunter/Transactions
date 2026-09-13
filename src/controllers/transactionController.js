import Transaction from "../models/transactionModel.js";

import Ledger from "../models/ledgerModel.js";

import emailService from "../services/emailService.js";

import Account from "../models/accountModel.js";

export const createTransaction = async (req, res) => {
  let session;

  try {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    // 1. Validate input

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message:
          "fromAccount, toAccount, amount and idempotencyKey are required",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    // 2. Check idempotency first

    const existingTransaction = await Transaction.findOne({
      idempotencyKey,
    });

    if (existingTransaction) {
      return res.status(200).json({
        message: `Transaction is ${existingTransaction.status.toLowerCase()}`,

        transaction: existingTransaction,
      });
    }

    // 3. Find accounts

    const fromUserAccount = await Account.findById(fromAccount);

    const toUserAccount = await Account.findById(toAccount);

    if (!fromUserAccount || !toUserAccount) {
      return res.status(404).json({
        message: "fromAccount or toAccount not found",
      });
    }

    // Check account ownership
    if (fromUserAccount.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You can only transfer from your own account",
      });
    }

    // 4. Check account status

    if (
      fromUserAccount.status !== "ACTIVE" ||
      toUserAccount.status !== "ACTIVE"
    ) {
      return res.status(400).json({
        message: "Both accounts must be active to perform a transaction",
      });
    }

    // 5. Don't allow transfer to same account

    if (fromAccount === toAccount) {
      return res.status(400).json({
        message: "Cannot transfer money to the same account",
      });
    }

    // 6. Check balance

    const balance = await fromUserAccount.getBalance();

    if (balance < amount) {
      return res.status(400).json({
        message: "Insufficient balance in the fromAccount",
      });
    }

    // 7. Start MongoDB transaction

    session = await Transaction.startSession();

    session.startTransaction();

    // 8. Create transaction record

    const transactions = await Transaction.create(
      [
        {
          fromAccount,

          toAccount,

          amount,

          idempotencyKey,

          status: "PENDING",
        },
      ],

      { session },
    );

    const transaction = transactions[0];

    // 9. Create DEBIT ledger entry

    await Ledger.create(
      [
        {
          account: fromAccount,

          type: "DEBIT",

          amount,

          transaction: transaction._id,
        },
      ],

      { session },
    );

    // 10. Create CREDIT ledger entry

    await Ledger.create(
      [
        {
          account: toAccount,

          type: "CREDIT",

          amount,

          transaction: transaction._id,
        },
      ],

      { session },
    );

    // 11. Mark transaction completed

    transaction.status = "COMPLETED";

    await transaction.save({ session });

    // 12. Commit everything

    await session.commitTransaction();

    // 13. Close session

    session.endSession();

    session = null;

    // 14. Send email AFTER successful commit
    emailService
      .sendTransactionEmail(req.user, {
        amount,
        type: "DEBIT",
        date: new Date().toLocaleDateString(),
      })
      .catch((err) => console.error("Email error:", err.message));

    // 15. Response

    return res.status(201).json({
      message: "Transaction completed successfully",

      transaction,
    });
  } catch (error) {
    // Rollback database transaction

    if (session) {
      await session.abortTransaction();

      session.endSession();
    }

    return res.status(500).json({
      message: "Error creating transaction",

      error: error.message,
    });
  }
};

export const createInitialFundsTransaction = async (req, res) => {
  let session;

  try {
    const { toAccount, amount, idempotencyKey } = req.body;

    // 1. Validate input
    if (!toAccount || !amount || !idempotencyKey) {
      return res.status(400).json({
        message: "toAccount, amount and idempotencyKey are required",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0",
      });
    }

    // 2. Check idempotency
    const existingTransaction = await Transaction.findOne({
      idempotencyKey,
    });

    if (existingTransaction) {
      return res.status(200).json({
        message: `Transaction is ${existingTransaction.status.toLowerCase()}`,
        transaction: existingTransaction,
      });
    }

    // 3. Find destination account
    const toUserAccount = await Account.findById(toAccount);

    if (!toUserAccount) {
      return res.status(404).json({
        message: "toAccount not found",
      });
    }

    // 4. Check destination account
    if (toUserAccount.status !== "ACTIVE") {
      return res.status(400).json({
        message: "Destination account must be active",
      });
    }

    // 5. Find or auto-create SYSTEM account
    // The system account acts as a mint — it has no balance restriction
    let fromUserAccount = await Account.findOne({
      user: req.user._id,
      status: "ACTIVE",
    });

    if (!fromUserAccount) {
      fromUserAccount = await Account.create({
        user: req.user._id,
        status: "ACTIVE",
        currency: "INR",
      });
    }

    // Check: Cannot transfer to system account itself
    if (fromUserAccount._id.toString() === toAccount.toString()) {
      return res.status(400).json({
        message: "Cannot add initial funds to the system account itself. toAccount must be a client/user account.",
      });
    }

    // 6. Start MongoDB transaction
    session = await Transaction.startSession();
    session.startTransaction();

    // 7. Create transaction document
    const transaction = new Transaction({
      fromAccount: fromUserAccount._id,
      toAccount,
      amount,
      idempotencyKey,
      status: "PENDING",
    });

    await transaction.save({ session });

    // 8. Debit SYSTEM account
    await Ledger.create(
      [
        {
          account: fromUserAccount._id,
          type: "DEBIT",
          amount,
          transaction: transaction._id,
        },
      ],
      { session },
    );

    // 9. Credit USER account
    await Ledger.create(
      [
        {
          account: toAccount,
          type: "CREDIT",
          amount,
          transaction: transaction._id,
        },
      ],
      { session },
    );

    // 10. Mark transaction completed
    transaction.status = "COMPLETED";

    await transaction.save({ session });

    // 11. Commit
    await session.commitTransaction();

    session.endSession();
    session = null;

    return res.status(201).json({
      message: "Initial funds added successfully",
      transaction,
    });
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }

    return res.status(500).json({
      message: "Error creating initial funds transaction",
      error: error.message,
    });
  }
};
