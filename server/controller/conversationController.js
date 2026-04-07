import db from "../db/index.js";

const ConversationController = {

    conversationDelete: async (req, res) => {
        const { convoId } = req.params;
        if (!convoId) {
            return res.json({ message: "No conversation with that ID." });
        }
        try {
            // Delete the conversation document
            const deletedConvo = await db.ConversationModel.findByIdAndDelete(convoId);
            if (!deletedConvo) {
                return res.json({ message: "No conversation found to delete." });
            }
            
            // Remove the conversation reference from all users' conversation arrays
            await db.User.updateMany(
                { conversation: convoId },
                { $pull: { conversation: convoId } }
            );
            // Find all messages associated with this conversation
            const messages = await db.MessagingModel.find({ conversationId: convoId });
            const messageIds = messages.map(msg => msg._id);
            // Delete all messages from the Message schema
            await db.MessagingModel.deleteMany({ conversationId: convoId });
            // Remove those messages from all relevant users' messages arrays
            if (messageIds.length > 0) {
                await db.User.updateMany(
                    { messages: { $in: messageIds } },
                    { $pull: { messages: { $in: messageIds } } }
                );
            }
            return res.json({ message: "Conversation and associated messages deleted successfully!" }); // react-hot-toast: success
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error deleting conversation." }); // react-hot-toast: error
        }
    },

   getAllConvo: (req, res) => {
      db
         .ConversationModel
         .find({})
         .then(data => res.json(data))
         .catch(err => console.log(err))
   },

   getSingleConvo: (req, res) => {
      let { _id } = req.params
      db
         .ConversationModel
         .findOne({ _id })
         .then(data => res.json(data))
         .catch(err => console.log(err))

   },

}

export default ConversationController