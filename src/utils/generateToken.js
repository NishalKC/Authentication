import jwt from "jsonwebtoken"
import config from "../config/config.js"

const generateToken = (session, exp) => {
    let token = jwt.sign(
        {id: session._id,
        },
        config.JWT_SECRET,
        {
            expiresIn: exp
        }

    )
    return token 
}

export default generateToken