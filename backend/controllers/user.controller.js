import userModel from "../models/user.models.js"
import userService from "../services/user.services.js"
import { validationResult } from "express-validator"

modules.exports.registerUser = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { firstname, lastname, email, password } = req.body;
        const hashedPassword = await userModel.hashedPassword(password);

        const user = await userService.createUser({ firstname, lastname, email, password: hashedPassword });
        
    } catch (error) {
        next(error);
    }
    const token = user.generateAuthToken(); 

    res.status(201).json({ message: 'User created successfully', token, user });

}
