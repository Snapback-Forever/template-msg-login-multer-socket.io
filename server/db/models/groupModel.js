import mongoose from "mongoose"

const groupSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        require: true
    },

    groupAdmin: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    staff: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],

    groupMembers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],

    removedFromGroup: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    post: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        default: []
    }],

    groupLogo: {
        type: String
    },

    groupName: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },

    location: {
        type: String,
        require: true
    },

    description: {
        type: String
    },

    groupWebsite: {
        type: String,
        match: /^https?:\/\/.+$/ // Accepts any http/https URL
    },


}, {

    timestamps: true

})
export default mongoose.model('Group', groupSchema)