import captainModel from "../models/captain.model.js";
import captainService from "../services/captainUser.service.js";
import blacklistModel from "../models/blacklist.Model.js";
import { validationResult } from "express-validator";

const toPublicCaptain = (captain) => {
    const captainData = captain.toObject();
    delete captainData.password;
    delete captainData.verificationCode;
    delete captainData.verificationCodeExpires;
    delete captainData.verificationAttempts;
    return captainData;
};

const registerCaptain = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password, fullName, vehicle } = req.body;
        const isCaptainExists = await captainModel.findOne({ email });
        if (isCaptainExists) {
            return res.status(409).json({
                message: isCaptainExists.isVerified
                    ? 'Captain with this email already exists'
                    : 'Account exists but email verification is still required',
                verificationRequired: !isCaptainExists.isVerified
            });
        }

        const hashedPassword = await captainModel.hashedPassword(password);
        const captain = await captainService.createCaptain({
            fullName: {
                firstname: fullName.firstname,
                lastname: fullName.lastname
            },
            email,
            password: hashedPassword,
            vehicle
        });

        return res.status(201).json({
            message: 'Verification code sent',
            email: captain.email,
            verificationRequired: true
        });
    } catch (error) {
        return next(error);
    }
};

const loginCaptain = async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        try {
            const { email, password } = req.body;
            const captain = await captainModel.findOne({ email }).select('+password');
            if (!captain) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }
            const isMatch = await captain.comparePassword(password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }
            if (!captain.isVerified) {
                return res.status(403).json({
                    message: 'Please verify your email before signing in',
                    verificationRequired: true
                });
            }

            const token = captain.generateAuthToken();
            return res.status(200).json({
                message: 'Captain logged in successfully',
                token,
                captain: toPublicCaptain(captain)
            });
        } catch (error) {
            return next(error);
        }
};

const getCaptainProfile = async (req, res, next) => {
    try {
        const captain = req.captain;
        return res.status(200).json({
            message: 'Captain profile retrieved successfully',
            captain
        });
    } catch (error) {
        return next(error);
    }
};

const updateCaptainStatus = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const captain = await captainModel.findOneAndUpdate(
            {
                _id: req.captain._id,
                ...(req.body.status === 'inactive' ? { currentRide: null } : {})
            },
            { $set: { status: req.body.status } },
            { returnDocument: 'after', runValidators: true }
        );

        if (!captain) {
            return res.status(409).json({
                message: 'Complete your current ride before going offline.'
            });
        }

        return res.status(200).json({
            message: 'Captain status updated successfully',
            captain
        });
    } catch (error) {
        return next(error);
    }
};

const logoutCaptain = async (req, res, next) => {
    try {
        await blacklistModel.create({ token: req.authToken });
        res.clearCookie('token');
        return res.status(200).json({ message: 'Captain logged out successfully' });
    } catch (error) {
        return next(error);
    }

}

const verifyEmail = async (req,res, next)=>{
    try{
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const {email, code } = req.body
        const verification = await captainService.verifyCaptainEmail({email, code})
        if (!verification) {
            return res.status(400).json({ message: 'Invalid or expired verification code' });
        }

        const { captain, token } = verification;
        return res.status(200).json({
            message: 'Captain email verified successfully',
            token,
            captain: toPublicCaptain(captain)
        });

    }catch(error){
        return next(error);
    }
}
const resendVerification = async(req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email } = req.body
        await captainService.resendCaptainVerification(email)
        return res.status(200).json({
            message: 'If an unverified account exists for that email, a verification code has been sent.'
        });

    } catch (error) {
        return next(error);
    }
}

export default {
    registerCaptain,
    loginCaptain,
    getCaptainProfile,
    updateCaptainStatus,
    logoutCaptain,
    verifyEmail,
    resendVerification
};