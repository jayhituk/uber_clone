import userModel from "../models/user.models.js"
import userService from "../services/user.services.js"
import { validationResult } from "express-validator"
import blacklistModel from "../models/blacklist.Model.js"

const userController = {
    registerUser: async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { fullName, email, password } = req.body;

            const isUserExists = await userModel.findOne({ email });
                if (isUserExists) {
                    return res.status(400).json({ message: 'User with this email already exists' });
                }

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
    },
    
    loginUser: async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, password } = req.body;
            const loginResult = await userService.loginUser({ email, password });
            if (!loginResult) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            const { user, token } = loginResult;

            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production'
            });
            return res.status(200).json({ message: 'User logged in successfully', token, user });
        } catch (error) {
            return next(error);
        }
    },

    getUserProfile: async (req, res, next) => {
        try {
            const userId = req.user._id;
            const user = await userModel.findById(userId).select('-password');
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }
            return res.status(200).json({ user });
        } catch (error) {
            return next(error);
        }
    },

    logoutUser: async (req, res, next) => {
        try {
            res.clearCookie('token');
            const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
            await blacklistModel.create({ token });

            return res.status(200).json({ message: 'Logged out successfully' });
        } catch (error) {
            return next(error);
        }
    }









};

export default userController
