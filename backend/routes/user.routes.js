import express from "express"

const router = express.Router()
import {body} from "express-validator"
import userController from "../controllers/user.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js"

router.get('/profile', authMiddleware, userController.getUserProfile)

router.post('/register',[
    body('email').trim().toLowerCase().isEmail().withMessage('Invalid email address'),
    body('password')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/)
        .withMessage('Password must be at least 6 characters long and contain at least one letter and one number')
        .hide(),
    body('fullName.firstname')
        .trim()
        .isLength({ min: 3 })
        .withMessage('Firstname must be at least 3 characters long'),
    body('fullName.lastname')
        .optional({ checkFalsy: true })
        .trim()
        .isLength({ min: 4 })
        .withMessage('Lastname must be at least 4 characters long')
], userController.registerUser)

router.post('/login',[
    body('email').trim().toLowerCase().isEmail().withMessage('Invalid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
        .hide()
], userController.loginUser)

router.post('/logout', authMiddleware, userController.logoutUser)
router.post('/verify-email', [
    body('email').trim().toLowerCase().isEmail().withMessage('Invalid email address'),
    body('code')
        .trim()
        .matches(/^\d{6}$/)
        .withMessage('Verification code must contain 6 digits')
        .hide()
], userController.verifyEmail)
router.post('/resend-verification', [
    body('email').trim().toLowerCase().isEmail().withMessage('Invalid email address')
], userController.resendVerification)


export default router