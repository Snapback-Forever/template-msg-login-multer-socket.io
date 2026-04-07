import db from "../db/index.js";

const groupControllers = {

    addGroup: async (req, res) => {
        const { userId } = req.params;
        const { groupLogo, groupName, location, description, groupWebsite } = req.body;
        try {
            // Check for duplicate group name
            const existingGroup = await db.Group.findOne({ groupName });
            if (existingGroup) {
                return res.json({ message: "Group Name Is Already Being Used" }); // react-hot-toast
            }
            // Check if user exists
            const user = await db.User.findById(userId);
            if (!user) {
                return res.json({ message: "No data found for that user" }); // react-hot-toast
            }
            // Create new group, adding creator to groupAdmin, staff, and groupMembers
            const newGroup = new db.Group({
                userId: user._id,
                groupLogo,
                groupName,
                location,
                description,
                groupWebsite,
                groupAdmin: [user._id],    // Add creator to groupAdmin
                staff: [user._id],         // Add creator to staff
                groupMembers: [user._id]   // Add creator to groupMembers
            });
            const savedGroup = await newGroup.save();
            // Update user's groupAdmin and inGroup arrays
            await db.User.findByIdAndUpdate(
                user._id,
                {
                    $addToSet: { // Prevent duplicates
                        groupAdmin: savedGroup._id,
                        inGroup: savedGroup._id
                    }
                },
                { new: true }
            );
            return res.json({ message: "Group created and user updated successfully!" }); // react-hot-toast
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Server Error", error: err }); // react-hot-toast
        }
    },

    deleteGroup: async (req, res) => {
        const { groupId } = req.params;
        if (!groupId) {
            return res.json({ message: "NO Group WITH THAT ID #" }); // react-hot-toast: error
        }
        try {
            // Delete the group
            const group = await db.Group.findByIdAndDelete(groupId);
            if (!group) {
                return res.json({ message: "Group not found or already deleted" }); // react-hot-toast: error
            }
            // Remove group from all users (groupAdmin, staff, staffMember, groupMembers, inGroup, post arrays)
            await db.User.updateMany(
                {
                    $or: [
                        { groupAdmin: group._id },
                        { staff: group._id },
                        { staffMember: group._id },
                        { groupMembers: group._id },
                        { inGroup: group._id },
                        { post: { $in: group.post } }
                    ]
                },
                {
                    $pull: {
                        groupAdmin: group._id,
                        staff: group._id,
                        staffMember: group._id,
                        groupMembers: group._id,
                        inGroup: group._id,
                        post: { $in: group.post }
                    }
                }
            );
            // Remove group from all members' inGroup and staffMember arrays (redundancy)
            if (Array.isArray(group.groupMembers) && group.groupMembers.length > 0) {
                await db.User.updateMany(
                    { _id: { $in: group.groupMembers } },
                    { $pull: { inGroup: group._id, staffMember: group._id } }
                );
            }
            // Remove group from all staff's staff and staffMember arrays (redundancy)
            if (Array.isArray(group.staff) && group.staff.length > 0) {
                await db.User.updateMany(
                    { _id: { $in: group.staff } },
                    { $pull: { staff: group._id, staffMember: group._id } }
                );
            }
            if (Array.isArray(group.post) && group.post.length > 0) {
                // Find all replies attached to those posts
                const replies = await db.Replies.find({ postId: { $in: group.post } });
                const replyIds = replies.map(reply => reply._id);
                // Delete all replies for these posts
                await db.Replies.deleteMany({ postId: { $in: group.post } });
                // Remove replies from users' Reply arrays
                if (replyIds.length > 0) {
                    await db.User.updateMany(
                        { Reply: { $in: replyIds } },
                        { $pull: { Reply: { $in: replyIds } } }
                    );
                }
                // Delete posts and remove from users' post arrays
                await db.Post.deleteMany({ _id: { $in: group.post } });
                await db.User.updateMany(
                    { post: { $in: group.post } },
                    { $pull: { post: { $in: group.post } } }
                );
            }
            return res.json({ message: "Group, associated posts, replies, and all references deleted successfully." }); // react-hot-toast: success
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Server error during group deletion." }); // react-hot-toast: error
        }
    },

    updateGroup: async (req, res) => {
        const { groupId } = req.params;
        const { groupLogo, groupName, location, description, groupWebsite } = req.body;
        try {
            // Only update provided fields
            const updateFields = { groupLogo, groupName, location, description, groupWebsite };
            // Remove undefined fields to prevent overwriting with undefined
            Object.keys(updateFields).forEach(
                key => updateFields[key] === undefined && delete updateFields[key]
            );
            const updatedGroup = await db.Group.findByIdAndUpdate(
                groupId,
                updateFields,
                { new: true }
            );
            if (updatedGroup) {
                return res.json(updatedGroup);
            } else {
                return res.status(404).json({ message: "That Group is not in the database" });
            }
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Server Error", error: err });
        }
    },

    getUserGroup: async (req, res) => {
        const { groupId } = req.params;
        try {
            const group = await db.Group.findById(groupId)
                .populate('groupMembers')
                .populate('staff')
                .populate('groupAdmin')
                .populate('post')
                .populate('userId'); // Optionally, populate the creator
            if (!group) {
                return res.status(404).json({ message: "Group not found" });
            }
            return res.json(group);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Error fetching group", error: err });
        }
    },

    getAllGroups: async (req, res) => {
        try {
            const groups = await db.Group.find({})

            return res.status(200).json(groups);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Error fetching groups", error: err });
        }
    },

    addGroupMember: async (req, res) => {
        const { groupId } = req.params;
        const { newMemberId, actionUserId } = req.body; // actionUserId must be in groupAdmin or staff
        try {
            // Find the group
            const group = await db.Group.findById(groupId);
            if (!group) {
                return res.json({ message: "Group not found." }); // react-hot-toast
            }
            // Check if actionUserId is groupAdmin or staff
            const isAdmin = Array.isArray(group.groupAdmin) && group.groupAdmin.some(id => id.equals(actionUserId));
            const isStaff = Array.isArray(group.staff) && group.staff.some(id => id.equals(actionUserId));
            if (!isAdmin && !isStaff) {
                return res.status(403).json({ message: "You are not authorized to add group members." }); // react-hot-toast
            }
            // Add new member to groupMembers array if not already present
            if (group.groupMembers.some(id => id.equals(newMemberId))) {
                return res.json({ message: "User is already a member of the group." }); // react-hot-toast
            }
            await db.Group.findByIdAndUpdate(
                groupId,
                { $addToSet: { groupMembers: newMemberId } },
                { new: true }
            );
            // Add group to the user's inGroup array
            await db.User.findByIdAndUpdate(
                newMemberId,
                { $addToSet: { inGroup: group._id } },
                { new: true }
            );
            return res.json({ message: "Member added successfully!" }); // react-hot-toast
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error adding member to group." }); // react-hot-toast
        }
    },

    removeGroupMember: async (req, res) => {
        const { groupId } = req.params;
        const { memberId, actionUserId } = req.body; // actionUserId must be groupAdmin or staff
        try {
          const group = await db.Group.findById(groupId);
          if (!group) {
            return res.json({ message: "Group not found." });
          }
          // Check if actionUserId is groupAdmin or staff
          const isAdmin = Array.isArray(group.groupAdmin) && group.groupAdmin.some(id => id.equals(actionUserId));
          const isStaff = Array.isArray(group.staff) && group.staff.some(id => id.equals(actionUserId));
          if (!isAdmin && !isStaff) {
            return res.status(403).json({ message: "You are not authorized to remove group members." });
          }
          // Remove member from groupMembers
          await db.Group.findByIdAndUpdate(
            groupId,
            { 
              $pull: { groupMembers: memberId, staff: memberId, groupAdmin: memberId },
              $addToSet: { removedFromGroup: memberId }
            },
            { new: true }
          );
          // Remove group from user's inGroup and add to removedFromGroup
          await db.User.findByIdAndUpdate(
            memberId,
            { 
              $pull: { inGroup: group._id, staffMember: group._id, groupAdmin: group._id },
              $addToSet: { removedFromGroup: group._id }
            },
            { new: true }
          );
          // Remove posts by this user for this group
          await db.Post.deleteMany({
            userId: memberId,
            postForGroup: groupId // assuming you store groupId here
          });
          // Remove replies by this user in this group
          await db.Replies.deleteMany({
            userId: memberId,
            groupId: groupId // assuming Replies stores groupId
          });
          return res.json({ message: "Member removed successfully!" });
        } catch (error) {
          console.error(error);
          res.status(500).json({ message: "Error removing member from group." });
        }
      },
      
    makeUserStaff: async (req, res) => {
        const { groupId } = req.params;
        const { targetUserId, actionUserId } = req.body; // actionUserId must be in groupAdmin
        try {
            // Find the group
            const group = await db.Group.findById(groupId);
            if (!group) {
                return res.json({ message: "Group not found." });
            }
            // Check if actionUserId is in groupAdmin array
            const isAdmin = Array.isArray(group.groupAdmin) && group.groupAdmin.some(id => id.equals(actionUserId));
            if (!isAdmin) {
                return res.status(403).json({ message: "You are not authorized to add staff members." });
            }
            // Add user to staff array if not already present
            if (group.staff.some(id => id.equals(targetUserId))) {
                return res.json({ message: "User is already a staff member." });
            }
            await db.Group.findByIdAndUpdate(
                groupId,
                { $addToSet: { staff: targetUserId } },
                { new: true }
            );
            // Add group to the user's staffMember array
            await db.User.findByIdAndUpdate(
                targetUserId,
                { $addToSet: { staffMember: group._id } },
                { new: true }
            );
            return res.json({ message: "User has been promoted to staff successfully!" }); // react-hot-toast
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error adding user to staff." });
        }
    },

    promoteStaffToAdmin: async (req, res) => {
        const { groupId } = req.params;
        const { targetUserId, actionUserId } = req.body; // The admin making the request
        try {
            // Fetch group
            const group = await db.Group.findById(groupId);
            if (!group) {
                return res.status(404).json({ message: "Group not found." }); // react-hot-toast
            }
            // Authorization: actionUserId must be in groupAdmin
            const isAdmin = Array.isArray(group.groupAdmin) && group.groupAdmin.some(id => id.equals(actionUserId));
            if (!isAdmin) {
                return res.status(403).json({ message: "You are not authorized to promote staff members." }); // react-hot-toast
            }
            // targetUserId must be in staff
            const isStaff = Array.isArray(group.staff) && group.staff.some(id => id.equals(targetUserId));
            if (!isStaff) {
                return res.status(400).json({ message: "Target user is not a staff member." }); // react-hot-toast
            }
            // Prevent duplicates
            if (group.groupAdmin.some(id => id.equals(targetUserId))) {
                return res.json({ message: "User is already a group admin." }); // react-hot-toast
            }
            // Add user to groupAdmin array in the group
            await db.Group.findByIdAndUpdate(
                groupId,
                { $addToSet: { groupAdmin: targetUserId } },
                { new: true }
            );
            // Add group to the user's groupAdmin array in User schema
            await db.User.findByIdAndUpdate(
                targetUserId,
                { $addToSet: { groupAdmin: group._id } },
                { new: true }
            );
            return res.json({ message: "Staff member promoted to group admin!" }); // react-hot-toast
        } catch (err) {
            console.error(err);
            return res.status(500).json({ message: "Server error during promotion.", error: err }); // react-hot-toast
        }
    },

}

export default groupControllers

