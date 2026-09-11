import Account from "../models/accountModel.js";

export const createAccount = async (req, res) => {
  try {
    const account = await Account.create({
      user: req.user._id,
    });
    console.log(account);
    res.status(201).json({
      account,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating account", error: error.message });
  }
};
export const getUserAccounts = async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.user._id });
    res.status(200).json({ accounts });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching user accounts", error: error.message });
  }
};
