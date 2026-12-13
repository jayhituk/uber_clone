import mongoose from "mongoose"

const blackListTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 3600 // Token will be removed from the blacklist after 1 hour
    }
})

const BlackListToken = mongoose.model('BlackListToken', blackListTokenSchema)

export default BlackListToken