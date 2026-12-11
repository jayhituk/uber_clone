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

export default { createUser }

