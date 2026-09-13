import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import BlackList from "../models/blackListModel.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        message: "token is missing",
      });
    }
    const isBlacklisted = await BlackList.findOne({ token });
    if (isBlacklisted) {
      return res.status(401).json({
        message: "token is blacklisted",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "token is invalid",
    });
  }
};

export const authSystemMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({
        message: "token is missing",
      });
    }

    const isBlacklisted = await BlackList.findOne({ token });
    if (isBlacklisted) {
      return res.status(401).json({
        message: "token is blacklisted",
      });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("+systemUser");
    if (!user || !user.systemUser) {
      return res.status(401).json({
        message: "You are not authorized to access this route",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "token is invalid",
    });
  }
};
