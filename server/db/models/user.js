import mongoose from "mongoose"
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({

    conversation: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        default: []
    }],

    inGroup: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    staffMember: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    groupAdmin: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    removedFromGroup: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: []
    }],

    messages: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
        default: []
    }],

    post: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: []
    }],

    Reply: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Reply",
        default: []
    }],

    blockedUser: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],

    blockedFromUser: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],

    AdminBlockedUserEmail: [{
        type: mongoose.Schema.Types.String,
        default: []
    }],

    profilePic: {
        type: String,

    },
 
    //   MULTER SAVING AREA
    profilePicFileId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },

    profilePicBucketName: {
        type: String,
        default: null
    },
    // END OF MULTER Save

    accountName: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },

    firstName: {
        type: String,
        required: true,
    },

    lastName: {
        type: String,
        required: true,
    },

    location: {
        type: String,
        required: true
    },

    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        minlength: 8,
        trim: true
    },

    accept: {
        type: String,
    },

    dateOfBirth: {
        type: String,
        required: true,
    },

    admin: {
        type: Boolean,
        default: false
    },

    isLogin: {
        type: Boolean,
        default: false
    },

    isCompany: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
})

userSchema.methods.toJSON = function () {
    const user = this;
    const userObject = user.toObject();

    delete userObject.password;

    return userObject;
}

export default mongoose.model("User", userSchema)