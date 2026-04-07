import { Router } from "express"
import controllers from "../controller/index.js"

const groupRouter = Router()

groupRouter
    .route("/addGroup/:userId")
    .post(controllers.addGroup)

groupRouter
    .route("/deleteGroup/:groupId")
    .post(controllers.deleteGroup)

groupRouter
    .route("/updateGroup/:groupId")
    .post(controllers.updateGroup)

groupRouter
    .route("/getUserGroup/:groupId")
    .get(controllers.getUserGroup)

groupRouter
    .route("/getAllGroups")
    .get(controllers.getAllGroups)

groupRouter
    .route("/addGroupMember/:groupId")
    .post(controllers.addGroupMember);

groupRouter
    .route("/removeGroupMember/:groupId")
    .post(controllers.removeGroupMember);

groupRouter
    .route("/makeUserStaff/:groupId")
    .post(controllers.makeUserStaff);

groupRouter
    .route("/promoteStaffToAdmin/:groupId")
    .post(controllers.promoteStaffToAdmin);

export default groupRouter