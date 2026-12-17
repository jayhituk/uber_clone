import dotenv from "dotenv"
dotenv.config()
import cookieParser from "cookie-parser"
import express from "express"
import cors from "cors"
import connectDB from "./db/db.js"
import userRoutes from "./routes/user.routes.js"
import captainRoutes from "./routes/captain.routes.js"
import mapsRoutes from "./routes/maps.routes.js"
import rideRoutes from "./routes/ride.routes.js"

const app = express()
app.use(cors())
app.use(express.json())
app.use(cookieParser())
connectDB()



app.get("/home", (req, res) => {
  res.send("Hello World")
})
app.use("/users", userRoutes)
app.use("/captains", captainRoutes)
app.use("/maps", mapsRoutes)
app.use("/rides", rideRoutes)

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  const statusCode =
    Number.isInteger(error.statusCode) && error.statusCode >= 400
      ? error.statusCode
      : 500

  if (statusCode >= 500) {
    console.error(error)
  }

  return res.status(statusCode).json({
    message:
      statusCode === 503
        ? error.message
        : statusCode >= 500
          ? 'An unexpected server error occurred.'
          : error.message
  })
})

export default app