import mongoose from "mongoose"
import config from "./config.js"

const ConnectDB = async () => {
    try {
        await mongoose.connect(config.MONGO_URI)
        console.log("Connected to DB");

    } catch (error) {
        console.log(error.message);
        console.log("Failed to connect")
        
        
    }
}

export default ConnectDB
