import http from "http"
import app from "./app.js"
import mongoose from "mongoose"


const PORT = process.env.PORT || 3000
const server = http.createServer(app)

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})