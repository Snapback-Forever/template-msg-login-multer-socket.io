
import mongoose from "mongoose"

const postSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        require: true
    },
    
    reply: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Replies",
        default: []
    }],

    postForGroup: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    accountName:  {
        type: String,
        required: true
    },

    postTitle: {
        type: String,
    },

    postBody: {
        type: String,
        required: true
    }

}, {
    timestamps: true
})

export default mongoose.model("Post", postSchema)

