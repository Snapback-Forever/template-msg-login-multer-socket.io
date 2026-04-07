import {Router} from "express"
import controllers from "../controller/index.js"


const replyRouter = Router()

replyRouter
.route("/addReply/:postId")
.post(controllers.addReply)

replyRouter
.route("/deleteReply/:replyId")
.post(controllers.deleteReply)

replyRouter
.route("/singleReply/:replyId")
.get(controllers.getSingleReply)

replyRouter
.route("/allReply")
.get(controllers.getAllReplys)


export default replyRouter