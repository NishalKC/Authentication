import userModel from "../models/user.model.js";
import bcrypt from "bcrypt"
import generateToken from "../utils/generateToken.js";
import jwt from "jsonwebtoken"
import config from "../config/config.js";
import sessionModel from "../models/session.model.js"
import { generateOTP, getOTPHTML } from "../utils/generateOTP.js";
import otpModel from "../models/otp.model.js";
import { sendEmail } from "../services/email.service.js";
import crypto from 'node:crypto';


export const Register = async  (req, res ) => {
    let { username, email, password } = req.body;

    let isAlreadyRegisterd= await  userModel.findOne({
        $or: [
            {username},
            {email}
        ]
    })
    
    if(isAlreadyRegisterd) {
        return res.status(409).json({
            message: "User Already exist"
        })
    }
    let hashedpassword = await bcrypt.hash(password, 10)

    let user = await userModel.create({
        username,
        email,
        password: hashedpassword
    })
    let otp = generateOTP()
    let otpHtml = getOTPHTML(otp)
    let otpHash = crypto.createHash("sha256").update(otp).digest("hex")
    await otpModel.create({
        email,
        user: user._id,
        otpHash
    })
    await sendEmail(email, "OTP verification", `Your OTP is ${otp}`, otpHtml)
    // let session = await sessionModel.create({
    //     user: user._id,
    //     ip: req.ip,
    //     userAgent: req.headers["user-agent"],
    //     expiresAt: new Date(Date.now() + 7 * 24 *60 * 60 * 1000)
    // })

    // let token = generateToken(session, "7d")
    // res.cookie("Token", token, {
    //     httpOnly: true,
    //     secure: true,
    //     sameSite: "strict",
    //     maxAge: 7 * 24 *60 * 60 * 1000
    // })
    res.status(201).json({
        message: "User register sucesfully ",
        user: {
            username: user.username,
            email: user.email,
            verified: user.verified
        }
    })

}

export const get_me = async (req, res ) => {
    const token = req.cookies.Token
    if(!token ) return res.status(401).json({message: "token not found"})

    let decoded = jwt.verify(token , config.JWT_SECRET)
    let session = await sessionModel.findOne({_id: decoded.id, revorked: false})
    let user = await userModel.findOne({_id: session.user}).select("-password")
    return res.status(200).json({
        message: "user fetch sucesfully",
        user
    })
} 


export const logout = async (req, res ) => {
    let token  = req.cookies.Token

    if(!token) return res.status(404).json({message: "Refresh token not found"})
    
    let decoded= jwt.verify(token , config.JWT_SECRET)
    let session = await sessionModel.findOne({
        _id: decoded.id,
        revorked: false
    })

    if(!session) return res.status(401).json({message: "invalid  token"})
    await sessionModel.deleteOne({_id: session._id})
    res.clearCookie("Token")

    return res.status(201).json({message: "logout sucesfully"})
}

export const login= async (req, res ) => {
    let { email, password }= req.body
    
    let user = await userModel.findOne({email})

    if(!user) {
        return res.status(404).json({
            message: "email or password is wrong"
        })
    }
    if(!user.verified){
        return res.status(401).json({
            message: "User not verified"
        })
    }
    let isuser = await bcrypt.compare(password, user.password)

    if(!isuser ){
        return res.status(401).json({
            message: "email or password is wrong"
        })
    }
    
    let session = await sessionModel.create({
        user: user._id,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        expiresAt: new Date(Date.now() + 7 * 24 *60 * 60 * 1000)
    })

    let token = generateToken(session, "7d")
    res.cookie("Token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 *60 * 60 * 1000
    })
    return res.status(201).json({
        message: "login sucesfully",
        user: {
            username: user.username,
            email: user.email
        }
    })
}

export const logoutfromalldevices = async (req, res ) => {
    let userId = req.user._id

    let user = await userModel.findOne({_id: userId})

    await sessionModel.deleteMany({user: userId})
    res.clearCookie("Token")
    res.status(200).json({
        message: "Logout from all devices "
    })
}

export const verification =async (req, res  ) => {
    let { otp, email} = req.body
    let otpHash = crypto.createHash("sha256").update(otp).digest("hex")

    let otpDoc = await otpModel.findOne({
        email,
        otpHash
    })
    if(!otpHash) {
        return res.status(404).json({
            message : "Invalid OTP"
        })
    }

    let user = await userModel.findOneAndUpdate({_id: otpDoc.user}, {
        verified: true
    })

    await otpModel.deleteMany({user: user._id})

    res.status(200).json({
        message: "Email verified",
        user
    })
}