import userModel from "../models/user.models.js"


const createUser = async ({fullName,email, password}) => {
   if(!fullName.firstname || !email || !password){
    throw new Error('All fields are required')
   }
   const user = userModel.create({
    fullName: {
        firstname: fullName.firstname,
        lastname: fullName.lastname
    },
    email,
    password
   })
   return user

}

const loginUser = async ({email, password}) => {
    if(!email || !password){
        throw new Error('All fields are required')
    }
    const user = await userModel.findOne({email}).select('+password')
    if(!user){
        throw new Error('Invalid email or password')
    }
    const isMatch = await user.comparePassword(password)
    if(!isMatch){
        throw new Error('Invalid email or password')
    }
    
    const token = user.generateAuthToken()
    return { user, token }
}

const getUserProfile = async (userId) => {
    const user = await userModel.findById(userId).select('-password')
    if(!user){
        throw new Error('User not found')
    }
    return user
}
const logoutUser = async (req, res) => {
    res.clearCookie('token')
    return
}


export default { createUser, loginUser, getUserProfile, logoutUser }
