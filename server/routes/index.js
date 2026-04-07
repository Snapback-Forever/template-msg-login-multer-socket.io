import express from "express"
import authRouter from "./authRoutes.js"
import conversationRouter from "./convoRoutes.js"
import postRouter from "./postRoutes.js"
import replyRouter from "./replyRoutes.js"
import groupRouter from "./groupRoutes.js"
import uploadImages from "./uploadImageRoutes.js"

const routes = express.Router()

routes.use("/auth", authRouter)
routes.use("/post", postRouter)
routes.use("/group", groupRouter)
routes.use("/reply", replyRouter)
routes.use("/convo", conversationRouter)
routes.use("/upload", uploadImages)

export default routes
