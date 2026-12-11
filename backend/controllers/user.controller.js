import userModel from "../models/user.models.js"
import userService from "../services/user.services.js"
import { validationResult } from "express-validator"

const userController = {
    registerUser: async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { fullName, email, password } = req.body;
            const hashedPassword = await userModel.hashedPassword(password);

            const user = await userService.createUser({
                fullName: {
                    firstname: fullName.firstname,
                    lastname: fullName.lastname
                },
                email,
                password: hashedPassword
            });

            const token = user.generateAuthToken();
            return res.status(201).json({ message: 'User created successfully', token, user });
        } catch (error) {
            return next(error);
        }
    }
}

export default userController
