const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Project = require("../models/Project");

// Create or retrieve conversation for an accepted project
exports.getOrCreateConversation = async (req, res) => {
    try {
        const { projectId } = req.params;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found.",
            });
        }

        const userId = req.user._id.toString();

        const isClient = project.client.toString() === userId;

        const isFreelancer =
            project.assignedFreelancer?.toString() === userId;

        if (!isClient && !isFreelancer) {
            return res.status(403).json({
                success: false,
                message: "You are not part of this project.",
            });
        }

        if (!project.assignedFreelancer) {
            return res.status(400).json({
                success: false,
                message: "Chat becomes available after a proposal is accepted.",
            });
        }

        let conversation = await Conversation.findOne({
            project: projectId,
        });

        if (!conversation) {
            conversation = await Conversation.create({
                project: project._id,
                client: project.client,
                freelancer: project.assignedFreelancer,
            });
        }

        return res.status(200).json({
            success: true,
            conversation,
        });

    } catch (error) {
        console.error("Get conversation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load conversation.",
        });
    }
};


// Get messages
exports.getMessages = async (req, res) => {
    try {
        const conversation = await Conversation.findById(
            req.params.conversationId
        );

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found.",
            });
        }

        const userId = req.user._id.toString();

        const allowed =
            conversation.client.toString() === userId ||
            conversation.freelancer.toString() === userId;

        if (!allowed) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this conversation.",
            });
        }

        const messages = await Message.find({
            conversation: conversation._id,
        })
            .populate("sender", "firstName lastName profileImage role")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            success: true,
            messages,
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load messages.",
        });
    }
};


exports.getMyConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            $or: [
                { client: req.user._id },
                { freelancer: req.user._id }
            ]
        })
            .populate("client", "firstName lastName profileImage")
            .populate("freelancer", "firstName lastName profileImage")
            .populate("project", "projectTitle")
            .sort({ lastMessageAt: -1 });

        const conversationsWithUnread = await Promise.all(
            conversations.map(async (conversation) => {

                const unreadCount = await Message.countDocuments({
                    conversation: conversation._id,
                    sender: { $ne: req.user._id },
                    read: false
                });

                return {
                    ...conversation.toObject(),
                    unreadCount
                };
            })
        );

        return res.status(200).json({
            success: true,
            conversations: conversationsWithUnread
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch conversations."
        });
    }
};

exports.markConversationRead = async (req, res) => {
    try {
        const conversation = await Conversation.findOne({
            _id: req.params.conversationId,
            $or: [
                { client: req.user._id },
                { freelancer: req.user._id },
            ],
        });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found",
            });
        }

        await Message.updateMany(
            {
                conversation: conversation._id,
                sender: { $ne: req.user._id },
                read: false,
            },
            {
                $set: { read: true },
            }
        );

        res.status(200).json({
            success: true,
            message: "Messages marked as read",
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to mark messages as read",
        });
    }
};