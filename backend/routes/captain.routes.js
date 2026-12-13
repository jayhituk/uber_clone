import express from "express"
import {body} from "express-validator"
import captainController from "../controllers/captain.controller.js"
import { authCaptain } from "../middlewares/auth.middleware.js"

const allowedEmailDomains = new Set(['gmail.com', 'icloud.com', 'me.com', 'mac.com'])
const router = express.Router()

router.post('/register',[
    body('email')
        .isEmail().withMessage('Invalid email address')
        .bail()
        .custom((email) => allowedEmailDomains.has(email.slice(email.lastIndexOf('@') + 1).toLowerCase()))
        .withMessage('Use a Gmail or Apple Mail address (@gmail.com, @icloud.com, @me.com, or @mac.com)'),
    body('password')
        .matches(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/)
        .withMessage('Password must be at least 6 characters long and contain at least one letter and one number')
        .hide(),
    body('fullName.firstname').isLength({ min: 3 }).withMessage('Firstname must be at least 3 characters long'),
    body('fullName.lastname').optional().isLength({ min: 3 }).withMessage('Lastname must be at least 3 characters long'),
    body('vehicle.color').isLength({ min: 3 }).withMessage('Vehicle color must be at least 3 characters long'),
    body('vehicle.plateNumber').isLength({ min: 3 }).withMessage('Vehicle plate number must be at least 3 characters long'),
    body('vehicle.capacity').isInt({ min: 1 }).withMessage('Vehicle capacity must be at least 1'),
    body('vehicle.vehicleType').isIn(['car', 'bike', 'auto', 'bus', 'truck']).withMessage('Invalid vehicle type')
], captainController.registerCaptain)

router.post('/login', [
    body('email')
        .isEmail().withMessage('Invalid email address')
        .bail()
        .custom((email) => allowedEmailDomains.has(email.slice(email.lastIndexOf('@') + 1).toLowerCase()))
        .withMessage('Use a Gmail or Apple Mail address (@gmail.com, @icloud.com, @me.com, or @mac.com)'),
    body('password')
        .matches(/^(?=.*[A-Za-z])(?=.*\d).{6,}$/)
        .withMessage('Password must be at least 6 characters long and contain at least one letter and one number')
        .hide()
], captainController.loginCaptain)


router.get('/profile', authCaptain, captainController.getCaptainProfile)

router.post('/logout', authCaptain, captainController.logoutCaptain)

export default router