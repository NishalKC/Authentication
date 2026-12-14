import { Router } from "express";
import * as authcontroller from "../controllers/auth.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const authRouter = Router()

authRouter.post("/register", authcontroller.Register)
authRouter.post("/login", authcontroller.login)
authRouter.get("/get-me",authMiddleware, authcontroller.get_me)
authRouter.get("/logout", authMiddleware ,authcontroller.logout)
authRouter.get("/logout-from-alldevices", authMiddleware ,authcontroller.logoutfromalldevices)
authRouter.get("/verify" ,authcontroller.verification)

export default authRouter