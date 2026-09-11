import nodemailer from "nodemailer";
import User from "../models/userModel.js";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error("Error connecting to email server:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend-Ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log("Message sent: %s", info.messageId);
    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

const sendRegistrationEmail = async (user) => {
  const subject = "Welcome to Backend-Ledger!";
  const text = `Hello ${user.name},\n\nThank you for registering with Backend-Ledger. We're excited to have you on board!\n\nBest regards,\nThe Backend-Ledger Team`;
  const html = `<p>Hello ${user.name},</p><p>Thank you for registering with Backend-Ledger. We're excited to have you on board!</p><p>Best regards,<br>The Backend-Ledger Team</p>`;
  await sendEmail(user.email, subject, text, html);
};

const sendTransactionEmail = async (user, transaction) => {
  const subject = "Transaction Notification";
  const text = `Hello ${user.name},\n\nA new transaction has been recorded in your account:\n\nAmount: ${transaction.amount}\nType: ${transaction.type}\nDate: ${transaction.date}\n\nBest regards,\nThe Backend-Ledger Team`;
  const html = `<p>Hello ${user.name},</p><p>A new transaction has been recorded in your account:</p><ul><li>Amount: ${transaction.amount}</li><li>Type: ${transaction.type}</li><li>Date: ${transaction.date}</li></ul><p>Best regards,<br>The Backend-Ledger Team</p>`;
  await sendEmail(user.email, subject, text, html);
};

const sendTransactionFailureEmail = async (user, transaction) => {
  const subject = "Transaction Failure Notification";
  const text = `Hello ${user.name},\n\nWe regret to inform you that your recent transaction has failed:\n\nAmount: ${transaction.amount}\nType: ${transaction.type}\nDate: ${transaction.date}\n\nPlease check your account and try again.\n\nBest regards,\nThe Backend-Ledger Team`;
  const html = `<p>Hello ${user.name},</p><p>We regret to inform you that your recent transaction has failed:</p><ul><li>Amount: ${transaction.amount}</li><li>Type: ${transaction.type}</li><li>Date: ${transaction.date}</li></ul><p>Please check your account and try again.</p><p>Best regards,<br>The Backend-Ledger Team</p>`;
  await sendEmail(user.email, subject, text, html);
};
export default {
  sendEmail,
  transporter,
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail,
};
