import userModel from '../models/user.models.js';
import blacklistModel from '../models/blacklist.Model.js';
import jwt from 'jsonwebtoken';
import captainModel from '../models/captain.model.js';

const getAuthToken = (req) => {
    const cookieToken = req.cookies?.token;
    const bearerToken = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    const token = cookieToken || bearerToken;

    if (typeof token !== 'string') {
        return undefined;
    }

    return token.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
};

export const authMiddleware = async (req, res, next) => {
    const token = getAuthToken(req);

    if (!token) {
        return res.status(401).json({ message: 'Access denied User not authenticated' });
    }

    try {
        const blacklistToken = await blacklistModel.findOne({ token });
        if (blacklistToken) {
            return res.status(401).json({ message: 'Access denied User not authenticated' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findById(decoded._id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Access denied User not authenticated' });
        }
        if (!user.isVerified) {
            return res.status(403).json({ message: 'Please verify your email first' });
        }

        req.user = user;
        next();
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) {
            return next(error);
        }
        return res.status(401).json({ message: 'Access denied User not authenticated' });
    }
};

export const authCaptain = async (req, res, next) => {
    const token = getAuthToken(req);

    if (!token) {
        return res.status(401).json({ message: 'Access denied Captain not authenticated' });
    }
    try {
        const blacklistToken = await blacklistModel.findOne({ token });
        if (blacklistToken) {
            return res.status(401).json({ message: 'Access denied Captain not authenticated' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const captain = await captainModel.findById(decoded._id).select('-password');
        if (!captain) {
            return res.status(401).json({ message: 'Access denied Captain not authenticated' });
        }
        if (!captain.isVerified) {
            return res.status(403).json({ message: 'Please verify your email first' });
        }

        req.authToken = token;
        req.captain = captain;
        next();
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) {
            return next(error);
        }
        return res.status(401).json({ message: 'Access denied Captain not authenticated' });
    }
};
