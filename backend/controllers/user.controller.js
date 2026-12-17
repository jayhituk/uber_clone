import userModel from "../models/user.models.js"
import userService from "../services/user.services.js"
import { validationResult } from "express-validator"
import blacklistModel from "../models/blacklist.Model.js"

const toPublicUser = (user) => {
    const userData = user.toObject();
    delete userData.password;
    delete userData.verificationCode;
    delete userData.verificationCodeExpires;
    delete userData.verificationAttempts;
    return userData;
};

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
                return res.status(409).json({
                    message: isUserExists.isVerified
                        ? 'User with this email already exists'
                        : 'Account exists but email verification is still required',
                    verificationRequired: !isUserExists.isVerified
                });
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

            return res.status(201).json({
                message: 'Verification code sent',
                email: user.email,
                verificationRequired: true
            });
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
            if (loginResult.requiresVerification) {
                return res.status(403).json({
                    message: 'Please verify your email before signing in',
                    verificationRequired: true
                });
            }

            const { user, token } = loginResult;
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            });
            return res.status(200).json({
                message: 'User logged in successfully',
                token,
                user: toPublicUser(user)
            });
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
    },

    verifyEmail: async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email, code } = req.body;
            const verification = await userService.verifyUserEmail({ email, code });
            if (!verification) {
                return res.status(400).json({
                    message: 'Invalid or expired verification code'
                });
            }

            const { user, token } = verification;
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax'
            });
            return res.status(200).json({
                message: 'Email verified successfully',
                token,
                user: toPublicUser(user)
            });
        } catch (error) {
            return next(error);
        }

    },
    resendVerification : async (req, res, next) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            const { email } = req.body;
            await userService.resendUserVerification(email);

            return res.status(200).json({
                message: 'If an unverified account exists for that email, a verification code has been sent.'
            });
        } catch (error) {
            return next(error);
        }
    }
};


export default userController
