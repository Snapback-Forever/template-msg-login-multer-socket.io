import db from "../db/index.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import config from "../config.js";

const authController = {
    
    registerUser: async (req, res) => {
        let { profilePic, accountName, firstName, lastName, location, email, password, password2, dateOfBirth, admin, accept, isLogin, isCompany, profilePicFileId, profilePicBucketName } = req.body;
        // ... previous validation as above
        const BirthDate = new Date(dateOfBirth);
        const todaysDate = new Date();
        const ageInMilliseconds = todaysDate - BirthDate;
        const ageInYears = ageInMilliseconds / (365.25 * 24 * 60 * 60 * 1000);
        const over18 = Math.floor(ageInYears);
        if (over18 < 18) {
            return res.json({ message: "➡️➡️ SORRY 😞 You MUST be over 18 to join this website. ⬅️⬅️" });
        }
        if (accountName?.match(/admin/ig)) {
            return res.json({ message: "➡️➡️ Admin is NOT a valid Account-Name please try again. ⬅️⬅️" });
        }
        if (password?.length < 8) {
            return res.json({ message: "➡️➡️ Password must be at least 8 characters ⬅️⬅️" });
        }
        if (!(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/).test(password)) {
            return res.json({ message: "➡️➡️ ALL PASSWORDS MUST CONTAIN - at least 8 characters -- 1 uppercase letter -- 1 lowercase letter && --1 number ⬅️⬅️" });
        }
        if (password !== password2) {
            return res.json({ message: "The password do not match, please re-enter" });
        }
        // Check email exists
        const emailExists = await db.User.findOne({ email });
        if (emailExists) {
            return res.json({ message: "➡️➡️ Email Already exists in this database ⬅️⬅️" });
        }
        // Check account name exists
        const accountExists = await db.User.findOne({ accountName });
        if (accountExists) {
            return res.json({ message: "➡️➡️ Account Name already exists, Please Try again ⬅️⬅️" });
        }
        // Hash password and create user
        const hashedPassword = bcrypt.hashSync(password, 10);
        // Create user document
        let newUser = new db.User({
            profilePic,
            profilePicFileId, 
            profilePicBucketName,
            accountName,
            firstName,
            lastName,
            location,
            email,
            password: hashedPassword,
            dateOfBirth,
            admin,
            accept,
            isLogin,
            isCompany
        });
        try {
            const savedUser = await newUser.save();
            // If you provide token, generate and include it below
            // const token = createToken(savedUser);
            return res.json({
                ...savedUser.toObject(),
                // token
            });
        } catch (err) {
            return res.status(500).json({ message: err.message || "Server error. Please try again." });
        }
    },

    loginUser: async (req, res) => {
        const { email, password } = req.body;
       
        try {
            // Admin block check
            const IAmAdmin = await db.User.findOne({ accountName: "ADMIN", AdminBlockedUserEmail: email });
            if (IAmAdmin) {
                return res.json({ error: "This Email Has Been Blocked By Admin" });
            }
            // Find user by email
            const user = await db.User.findOne({ email });
            if (!user) {
                return res.json({ error: `➡️➡️ ⁉️ ${email} is not in database, please register ⬅️⬅️` });
            }
            const validPassword = await bcrypt.compare(password, user.password);
            // console.log("RESULT OF COMPARE", validPassword);
            if (!validPassword) {
                return res.json({ error: "➡️➡️ ⛔ Oh No! Something went wrong! Please check email & password, & try again. ⬅️⬅️" });
            }
            // Success: create token
            const tokenData = {
                id: user._id,
                email: user.email
            };
            const token = jwt.sign(tokenData, config.TOKEN, { expiresIn: "1d" });
            const cookieOptions = {
                httpOnly: true,
                secure: true
            };
            const userSafe = user.toJSON();
            return res.cookie("token", token, cookieOptions).json({ data: userSafe, token });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ error: "Server error during login." });
        }
    },

    changePassword: async (req, res) => {
        const { password, passwordNew, password2 } = req.body;
        const userId = req.params.userId;
        try {
            const user = await db.User.findOne({ _id: userId });
            if (!user) {
                return res.json({ message: "⛔ No user found with that User." });
            }
            if (!bcrypt.compareSync(password, user.password)) {
                return res.json({ message: "⛔ Current password is incorrect." });
            }
            if (bcrypt.compareSync(passwordNew, user.password)) {
                return res.json({ message: "You can not use the same Password to make a New Password" });
            }
            if (passwordNew?.length < 8) {
                return res.json({ message: "➡️➡️ Password must be at least 8 characters ⬅️⬅️" });
            }
            if (!(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/).test(passwordNew)) {
                return res.json({ message: "➡️➡️ ALL PASSWORDS MUST CONTAIN - at least 8 characters -- 1 uppercase letter -- 1 lowercase letter && --1 number ⬅️⬅️" });
            }
            if (passwordNew !== password2) {
                return res.json({ message: "⛔ New passwords do not match." });
            }
            // Hash new password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(passwordNew, salt);
            // Update user's password
            user.password = hashedPassword;
            await user.save();
            return res.json({ message: "✅ Password changed successfully!" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error during password change." });
        }
    },

    adminChangePassword: async (req, res) => {
        try {
            const { passwordNew, password2 } = req.body;
            const userId = req.params.userId;

            // console.log('userId:', req.params.userId);
            // console.log('passwordNew:', req.body.passwordNew);
            // console.log('password2:', req.body.password2);

            const user = await db.User.findOne({ _id: userId });

            if (!user) return res.status(404).json({ message: "⛔ No user found with that User." });

            if (passwordNew?.length < 8) {
                return res.json({ message: "➡️➡️ Password must be at least 8 characters ⬅️⬅️" });
            }

            if (!(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/gm).test(passwordNew)) {
                return res.json({ message: "➡️➡️ ALL PASSWORDS MUST CONTAIN - at least 8 characters -- 1 uppercase letter -- 1 lowercase letter && --1 number ⬅️⬅️" })
            } else if (passwordNew !== password2) {
                return res.json({
                    message: "⛔ New passwords do not match."
                });
            }

            // ... password checks ...
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(passwordNew, salt);
            user.password = hashedPassword;
            await user.save();
            res.json({ message: "✅ Password changed successfully!" });
        } catch (error) {
            console.error(error); // Log full error on the server
            res.status(500).json({ message: "Internal Server Error" });
        }
    },

    // NOT BEING USED TO LOGOUT!!!
    logout: (req, res) => {
        // console.log("logout BANG")
        const cookieOptions = {
            http: true,
            secure: true
        }
        return res.cookie("token", "", cookieOptions).json({
            message: "Logged Out",
            success: true
        })
    },

    getUserById: (req, res) => {
        let { _id } = req.params
        db
            .User
            .findById({ _id })
            .then(data => {
                if (data) {
                    db
                        .User
                        .findById({ _id: data._id })
                        .select("-password")
                        .exec()
                        .then(data => res.json(data))

                        .catch(err => console.log(err))
                } else {
                    res.json({ message: "Something went horribly wrong!!!" })
                }
            })
            .catch(err => console.log(err))
    },

    getAllUsers: (req, res) => {
        // console.log("here",req)
        db
            .User
            .find()
            .then(data => {
                // console.log("test1", data)
                if (!data) {
                    return res.json({ message: "There are no users in the database." })
                } else {
                    // console.log("GET AllUsers ", data)
                    return res.json(data)
                }
            }).catch(err => console.log(err))

    },


    // YOU WILL NEED TO LINK THIS TO YOUR UPLOAD IMAGES DELETE CHUNKS ROUTE OTHER WISE IT WILL NOT DELETE THE ATTACHED CHUNKS YOU CREATED WITH MULTER.
    deleteUser: async (req, res) => {
        let { authId, userId } = req.params;
        try {
            const user = await db.User.findById(userId);
            if (!user) {
                return res.json({ message: "User DOES NOT exist" });
            }
            // Delete referenced documents
            await Promise.all([
                db.ConversationModel.deleteMany({ _id: { $in: user.conversation } }),
                db.Group.deleteMany({ _id: { $in: user.inGroup } }),
                db.Group.deleteMany({ _id: { $in: user.groupAdmin } }),
                db.MessagingModel.deleteMany({ _id: { $in: user.messages } }),
                db.Post.deleteMany({ _id: { $in: user.post } }),
                db.Replies.deleteMany({ _id: { $in: user.Reply } })
            ]);
            // Add user's email to admin's block list
            await db.User.findByIdAndUpdate(
                authId,
                { $push: { AdminBlockedUserEmail: user.email } },
                { new: true }
            );
            // Delete the user
            await db.User.findByIdAndDelete(userId);
            return res.json({ message: "User and related data deleted successfully!" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error during user deletion." });
        }
    },

    blockUser: async (req, res) => {
        const { userId, blockedUserId } = req.params;
        try {
            // Add blockedUserId to the user's block list
            const updatedUser = await db.User.findByIdAndUpdate(
                userId,
                { $push: { blockedUser: blockedUserId } },
                { new: true }
            ).populate("blockedUser");
            if (!updatedUser) {
                return res.json({ message: "Unable to block user. User not found." });
            }
            // Add userId to blockedUser's blockedFromUser list
            await db.User.findByIdAndUpdate(
                blockedUserId,
                { $push: { blockedFromUser: userId } }
            );
            // Respond with a success message
            return res.json({ message: "User blocked successfully!" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error during block user." });
        }
    },

    unBlockUser: async (req, res) => {
        const { userId, blockedUserId } = req.params;
        try {
            // Remove blockedUserId from user's block list
            const updatedUser = await db.User.findByIdAndUpdate(
                userId,
                { $pull: { blockedUser: blockedUserId } },
                { new: true }
            ).populate("blockedUser");
            if (!updatedUser) {
                return res.json({ message: "Unblock failed. User not found." });
            }
            // Remove userId from blockedUser's blockedFromUser list
            await db.User.findByIdAndUpdate(
                blockedUserId,
                { $pull: { blockedFromUser: userId } }
            );
            return res.json({ message: "User unblocked successfully!" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error during unblock user." });
        }
    },

    // WORKS PROFILE PIC, LOCATION ONLY
    updateProfile: async (req, res) => {
        const { userId } = req.params;
        const { profilePic, location, accountName, firstName, lastName } = req.body;
        const token = req.cookies.token || "";
        const user = getUserDetailsFromToken(token);
        try {
            const updated = await db.User.findByIdAndUpdate(
                userId,
                { profilePic, location, accountName, firstName, lastName },
                { new: true }
            );
            if (!updated) {
                return res.json({ message: "User Information Is NOT In Database" });
            }
            const data = await db.User.findById(userId).select("-password");
            return res.json({ data, user });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Error updating profile." });
        }
    }

}

export default authController