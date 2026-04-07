import express from "express"
import cors from "cors"
import config from "./config.js"
import db from "./db/index.js"
import routes from "./routes/index.js"
import cookieParser from "cookie-parser"
import { app } from "./socket/index.js"

// const app = express()

const PORT= config.PORT || 8080

app.use(cors())

app.get("/", (req, res)=> {
    res.json({ message: `Server is running at ${PORT}`})
})

app.use(express.json())
app.use(cookieParser())

app.use(routes)

db.connect(app)


export default app
