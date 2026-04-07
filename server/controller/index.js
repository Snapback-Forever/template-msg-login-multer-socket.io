import authController from "./authController.js"
import userDetails from "./userDetails.js"
import ConversationController from "./conversationController.js"
import postControllers from "./postControllers.js"
import replyController from "./replyControllers.js"
import groupControllers from "./groupControllers.js"


const controllers = {

    registerUser: authController.registerUser,
    login: authController.loginUser,
    logout: authController.logout,
    getUserById: authController.getUserById,
    getAllUsers: authController.getAllUsers,
    getSingleUser: authController.getSingleUser,
    deleteUser: authController.deleteUser,
    blockUser: authController.blockUser,
    unBlockUser: authController.unBlockUser,
    updateProfile: authController.updateProfile,
    changePassword: authController.changePassword,
    adminChangePassword: authController.adminChangePassword,

    conversationDelete: ConversationController.conversationDelete,
    getAllConvo: ConversationController.getAllConvo,
    getSingleConvo: ConversationController.getSingleConvo,

    userDetails: userDetails.userDetails,

    addPost: postControllers.addPost,
    deletePost: postControllers.deletePost,
    updatePost: postControllers.updatePost,
    getUserPosts: postControllers.getUserPosts,
    getAllPost: postControllers.getAllPost,

    addReply: replyController.addReply,
    deleteReply: replyController.deleteReply,
    getSingleReply: replyController.getSingleReply,
    getAllReplys: replyController.getAllReplys,

    addGroup: groupControllers.addGroup,
    deleteGroup: groupControllers.deleteGroup,
    updateGroup: groupControllers.updateGroup,
    getUserGroup: groupControllers.getUserGroup,
    getAllGroups: groupControllers.getAllGroups,
    addGroupMember: groupControllers.addGroupMember,
    removeGroupMember: groupControllers.removeGroupMember,
    makeUserStaff: groupControllers.makeUserStaff,
    promoteStaffToAdmin: groupControllers.promoteStaffToAdmin


}

export default controllers