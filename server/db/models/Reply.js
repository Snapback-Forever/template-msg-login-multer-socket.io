import mongoose from "mongoose"

const ReplySchema = new mongoose.Schema({

    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        required: true
    },

    replyUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    replyAccountName: {
        type: String
    },

    replyLocation: {
        type: String
    },

    replyMessage: {
        type: String,
        required: true
    }

}, {

    timestamps: true
})

export default mongoose.model("Reply", ReplySchema)