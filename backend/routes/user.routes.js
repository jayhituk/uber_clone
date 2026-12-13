import express from "express"

const router = express.Router()
import {body} from "express-validator"
import userController from "../controllers/user.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js"

router.get('/profile', authMiddleware, userController.getUserProfile)


router.post('/register',[
    body('email').isEmail().withMessage('Invalid email address'),
    body('password')
        .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/)
        .withMessage('Password must be at least 6 characters long and contain at least one letter and one number')
        .hide(),
    body('fullName.firstname').isLength({ min: 3 }).withMessage('Firstname must be at least 3 characters long'),
    body('fullName.lastname')
], userController.registerUser)

router.post('/login',[
    body('email').isEmail().withMessage('Invalid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
], userController.loginUser)

router.post('/logout', authMiddleware, userController.logoutUser)


export default router