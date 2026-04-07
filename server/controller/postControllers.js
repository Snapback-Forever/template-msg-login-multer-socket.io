import db from "../db/index.js";

const postControllers = {
    
    addPost: async (req, res) => {
        const { userId } = req.params;
        const { postForGroup, postTitle, postBody, location, accountName } = req.body;
        try {
            const user = await db.User.findById(userId);
            if (!user) {
                return res.json({ message: "No data found for that user" });
            }
            const newPost = new db.Post({
                userId: user._id,
                postForGroup,
                postTitle,
                postBody,
                location,
                accountName
            });
            const savedPost = await newPost.save();
            // Push the new post into the user's posts array
            await db.User.findByIdAndUpdate(
                user._id,
                { $push: { post: savedPost._id } },
                { new: true }
            );
            res.json({
                ...savedPost.toObject(),
                message: "Post created successfully!"
            });
        } catch (err) {
            console.error(err);
            // Handle validation errors from Mongoose
            if (err.name === 'ValidationError') {
                return res.status(400).json({ message: err.message });
            }
            res.status(500).json({ message: "Error creating post" });
        }
    },

    deletePost: async (req, res) => {
        const { postId } = req.params;
        if (!postId) {
            return res.json({ message: "NO POST WITH THAT ID #" });
        }
        try {
            // Delete the post
            const post = await db.Post.findByIdAndDelete(postId);
            if (!post) {
                return res.json({ message: "No post found to delete." });
            }
            // Remove post reference from user's posts array
            await db.User.findByIdAndUpdate(
                post.userId,
                { $pull: { post: post._id } },
                { new: true }
            );
            // Remove post from all groups (if applicable)
            await db.Group.updateMany(
                { posts: post._id },
                { $pull: { posts: post._id } }
            );
            // Find all replies associated with this post
            const replies = await db.Replies.find({ postId: post._id });
            // Delete all replies for this post
            await db.Replies.deleteMany({ postId: post._id });
            // Remove reply references from users' Reply arrays
            const replyIds = replies.map(reply => reply._id);
            await db.User.updateMany(
                { Reply: { $in: replyIds } },
                { $pull: { Reply: { $in: replyIds } } }
            );
            return res.json({ message: "Post and related replies deleted successfully!" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error deleting post." });
        }
    },

    updatePost: async (req, res) => {
        const { postId } = req.params;
        const { postTitle, postBody, postForGroup, location, accountName } = req.body;
        try {
            const updatedPost = await db.Post.findByIdAndUpdate(
                postId,
                { postTitle, postBody, postForGroup, location, accountName },
                { new: true }
            );
            if (!updatedPost) {
                return res.json({ message: "That post is not in the database" });
            }
            return res.json({ post: updatedPost, message: "Post updated successfully!" });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Error updating post." });
        }
    },

    getUserPosts: (req, res) => {
        let { _id } = req.params
        db
            .Post
            .findOne({ _id })
            .then(data => res.json(data))
            .catch(err => console.log(err))

    },

    getAllPost: (req, res) => {
        db
            .Post
            .find({})
            .then(data => res.json(data) )
            .catch(err => console.log(err))

    }
}

export default postControllers