import jwt from "jsonwebtoken";
import config from "../config/config.js";
import sessionModel from "../models/session.model.js";
import userModel from "../models/user.model.js";

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.Token;

    if (!token) {
      return res.status(401).json({ message: "Login first" });
    }
    const decoded = jwt.verify(token, config.JWT_SECRET);

    const session = await sessionModel.findOne({ _id: decoded.id });

    if (!session || session.expiresAt < Date.now()) {
      if (session) {
        await sessionModel.deleteOne({ _id: decoded._id });
      }
      res.clearCookie("Token");
      return res.status(401).json({ message: "Session expired" });
    }

    const user = await userModel.findById(session.user).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export default authMiddleware;
