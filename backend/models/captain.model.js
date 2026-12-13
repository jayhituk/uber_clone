import mongoose from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const captainSchema = new mongoose.Schema({
    fullName: {
        firstname: {
            type: String,
            required: true,
            minlength: [3, 'Firstname must be at least 3 characters long']
        },
        lastname: {
            type: String,
            minlength: [3, 'Lastname must be at least 3 characters long']
        }
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [
            /^(?=.{6,}$)[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:gmail\.com|icloud\.com|me\.com|mac\.com)$/i,
            'Use a Gmail or Apple Mail address (@gmail.com, @icloud.com, @me.com, or @mac.com)'
        ]
    },
    password: {
        type: String,
        required: true,
        select: false,
        match: [/^(?=.*[A-Za-z])(?=.*\d).{6,}$/, 
            'Password must be at least 6 characters long and contain at least one letter and one number'] 
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'inactive'
    },
    vehicle: {
        color: {
            type: String,
            required: true,
            minlength: [3, 'Vehicle color must be at least 3 characters long']
        },
        plateNumber: {
            type: String,
            required: true,
            minlength: [3, 'Vehicle plate number must be at least 3 characters long']
        },
        capacity: {
            type: Number,
            required: true,
            min: [1, 'Vehicle capacity must be at least 1']
        },
        vehicleType: {
            type: String,
            required: true,
           enum: ['car', 'bike', 'auto', 'bus', 'truck'],
            default: 'bike'
        }

    },
    socketId: {
        type: String
    },
    location: {
        lat: {
            type: Number,
        },
        lng: {
            type: Number,
        }
    }
})


captainSchema.methods.generateAuthToken = function() {
    const token = jwt.sign({ _id: this._id }, process.env.JWT_SECRET, 
        { expiresIn: '12h' });
    return token;
}

captainSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}

captainSchema.statics.hashedPassword = async function(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}

export default mongoose.model("Captain", captainSchema)


