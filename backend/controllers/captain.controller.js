import captainModel from "../models/captain.model.js";
import captainService from "../services/captainUser.service.js";
import blacklistModel from "../models/blacklist.Model.js";
import { validationResult } from "express-validator";

const registerCaptain = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password, fullName, vehicle } = req.body;
        const isCaptainExists = await captainModel.findOne({ email });
        if (isCaptainExists) {
            return res.status(400).json({ message: 'Captain with this email already exists' });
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

        const token = captain.generateAuthToken();
        const captainData = captain.toObject();
        delete captainData.password;

        return res.status(201).json({
            message: 'Captain registered successfully',
            token,
            captain: captainData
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
                return res.status(400).json({ message: 'Invalid email or password' });
            }
            const isMatch = await captain.comparePassword(password);
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid email or password' });
            }

            const token = captain.generateAuthToken();
            const captainData = captain.toObject();
            delete captainData.password;

            return res.status(200).json({
                message: 'Captain logged in successfully',
                token,
                captain: captainData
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

const logoutCaptain = async (req, res, next) => {
    try {
        await blacklistModel.create({ token: req.authToken });
        res.clearCookie('token');
        return res.status(200).json({ message: 'Captain logged out successfully' });
    } catch (error) {
        return next(error);
    }

}

export default { registerCaptain, loginCaptain, getCaptainProfile, logoutCaptain };