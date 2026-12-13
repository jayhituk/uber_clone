import captainModel from "../models/captain.model.js";
import captainService from "../services/captainUser.service.js";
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

export default { registerCaptain };