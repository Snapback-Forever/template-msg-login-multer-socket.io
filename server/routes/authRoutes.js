import controllers from "../controller/index.js";
import express from "express";

const authRouter = express.Router()


authRouter
    .route("/user-details/user")
    .get(controllers.userDetails)

authRouter
    .route("/register/user")
    .post(controllers.registerUser)

authRouter
    .route("/login/user")
    .post(controllers.login)

authRouter
    .route("/logout/user")
    .get(controllers.logout)

authRouter
    .route("/editProfile/:userId/user")
    .post(controllers.updateProfile)

authRouter
    .route("/getAllUsers/user")
    .get(controllers.getAllUsers)

authRouter
    .route("/getSingleUser/:_id/user")
    .get(controllers.getUserById)

authRouter
    .route("/blockUser/:userId/Block/:blockedUserId/user")
    .post(controllers.blockUser)

authRouter
    .route("/blockUser/:userId/unBlock/:blockedUserId/user")
    .post(controllers.unBlockUser)

authRouter
    .route("/deleteUser/:authId/blocked/:userId/delete")
    .post(controllers.deleteUser)

authRouter
    .route("/changePassword/:userId/user")
    .post(controllers.changePassword);

authRouter
    .route("/adminChangePassword/:userId/user")
    .post(controllers.adminChangePassword);

export default authRouter