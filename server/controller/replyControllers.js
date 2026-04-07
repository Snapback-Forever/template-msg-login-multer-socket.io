import db from "../db/index.js"


const replyController = {

    addReply: async (req, res) => {
        const { postId } = req.params;
        const { replyUserId, replyAccountName, replyLocation, replyMessage } = req.body;

        console.log("POST req.params", req.params)
        console.log("POST req.body", req.body)
        try {
            const post = await db.Post.findById(postId);
            if (!post) {
                return res.json({ message: "There is no message with this number" });
            }
            const newReply = new db.Replies({
                postId: post._id,
                replyUserId,
                replyAccountName,
                replyMessage,
                replyLocation
            });
            const savedReply = await newReply.save();
            await db.Post.findByIdAndUpdate(
                savedReply.postId,
                { $push: { reply: savedReply._id } },
                { new: true }
            );
            // Respond with the newly created reply and a success message
            return res.json({ reply: savedReply, message: "Reply created successfully!" });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: "Error creating reply." });
        }
    },

    getSingleReply: (req, res) => {

        let { replyId } = req.params
        // console.log("singlePRODUCT", replyId)
        db
            .Replies
            .findById(replyId)
            .then(data => {
                if (!data) {
                    res.json({ message: "no data" })

                } else {
                    return res.json(data)
                }
            })
            .catch(err => console.log(err))
    },

    getAllReplys: (req, res) => {
        // console.log('IN THE ROUTE');
        db
            .Replies
            .find({})
            .then(data => {
// console.log("HEREERE",data)
                res.json({ data })
            })
            .catch(err => console.log(err))

    },

    deleteReply: async (req, res) => {
        const { replyId } = req.params;
        if (!replyId) {
            return res.json({ message: "No Reply with this ID" }); // For react-hot-toast
        }
        try {
            // Find and delete the reply
            const reply = await db.Replies.findByIdAndDelete(replyId);
            if (!reply) {
                return res.json({ message: "Reply does not exist" }); // For react-hot-toast
            }
            // Remove reply from Post's reply array
            await db.Post.findByIdAndUpdate(
                reply.postId,
                { $pull: { reply: reply._id } },
                { new: true }
            );
            // Remove reply from User's Reply array
            await db.User.findByIdAndUpdate(
                reply.userId,
                { $pull: { Reply: reply._id } },
                { new: true }
            );
            return res.json({ message: "Reply deleted successfully!" }); // For react-hot-toast (success)
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error deleting reply." }); // For react-hot-toast (error)
        }
    },
}
  

export default replyController