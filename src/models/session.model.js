import mongoose from "mongoose"

const sessionSchema= mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: [true, "users is required"]
    },
    ip: {
        type: String,
        required: [true, "Ip is required"]
    },
    userAgent: {
        type: String,
        require: [true, "User Agent is required"]
    },
    revorked: {
        type: Boolean,
        default: false
    },
    expiresAt: { type: Date,
         required: true,
         index: { expires: 0 }
        }
},{
    timestamps: true
})

const sessionModel = mongoose.model("sessions", sessionSchema)

export default sessionModel