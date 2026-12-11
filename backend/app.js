import dotenv from "dotenv"
dotenv.config()

import express from "express"
import cors from "cors"
import connectDB from "./db/db.js"
import userRoutes from "./routes/user.routes.js"

const app = express()
app.use(cors())
app.use(express.json())
connectDB()
const PORT = process.env.PORT || 3000




app.get("/", (req, res) => {
  res.send("Hello World")
})
app.use("/users", userRoutes)
export default app