import userModel from '../models/user.models.js';
import blacklistModel from '../models/blacklist.Model.js';
import jwt from 'jsonwebtoken';

const authMiddleware = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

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

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Access denied User not authenticated' });
    }
};

export default authMiddleware;