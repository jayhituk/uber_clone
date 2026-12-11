import express from "express"

const router = express.Router()
import {body} from "express-validator"
import userController from "../controllers/user.controller.js"



router.post('/register',[
    body('email').isEmail().withMessage('Invalid email address'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('fullName.firstname').isLength({ min: 3 }).withMessage('Firstname must be at least 3 characters long'),
    body('fullName.lastname')
], userController.registerUser)



export default router