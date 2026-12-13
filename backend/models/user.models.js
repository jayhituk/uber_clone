import mongoose from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"



const userSchema = new mongoose.Schema(
  {
    fullName: {
        firstname: {
            type: String,
            required: true,
            minlength:[ 3, 'Firstname must be at least 3 characters long']
        },
        lastname: {
            type: String,
            minlength:[ 4, 'Lastname must be at least 4 characters long']
        }
    },
    email: {
        type: String,
        required: true,
        unique: true,
       match: [/^(?=.{6,}$)[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Email must be a valid email address']
    },
    password: {
        type: String,
        required: true,
        select: false,
        match: [/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/, 'Password must be at least 6 characters long and contain at least one letter and one number'] 
    },
    socketId: {
        type: String
    }
})

userSchema.methods.generateAuthToken = function() {
    const token = jwt.sign({ _id: this._id }, process.env.JWT_SECRET, 
        { expiresIn: '1h' });
    return token;
}

userSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
}
 
userSchema.statics.hashedPassword = async function(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
}




export default mongoose.model("User", userSchema)
