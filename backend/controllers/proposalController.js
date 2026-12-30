
const Proposal = require("../models/Proposal");
const Project = require("../models/Project");

// FREELANCER: SUBMIT PROPOSAL
exports.createProposal = async (req, res) => {
    try {
        const { projectId, bidAmount, deliveryTime, coverLetter } = req.body;

        if (!projectId || !bidAmount || !deliveryTime || !coverLetter?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all proposal fields.",
            });
        }

        const bid = Number(bidAmount);
        const days = Number(deliveryTime);

        if (!Number.isFinite(bid) || bid <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid bid amount.",
            });
        }

        if (!Number.isInteger(days) || days <= 0) {
            return res.status(400).json({
                success: false,
                message: "Delivery time must be a positive number of days.",
            });
        }

        if (coverLetter.trim().length < 20 || coverLetter.trim().length > 500) {
            return res.status(400).json({
                success: false,
                message: "Cover letter must contain 20 to 500 characters.",
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found.",
            });
        }

        if (project.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "This project is no longer accepting proposals.",
            });
        }

        const existingProposal = await Proposal.findOne({
            project: projectId,
            freelancer: req.user._id,
        });

        if (existingProposal) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted a proposal for this project.",
            });
        }

        const proposal = await Proposal.create({
            project: projectId,
            freelancer: req.user._id,
            bidAmount: bid,
            deliveryTime: days,
            coverLetter: coverLetter.trim(),
        });

        await Project.findByIdAndUpdate(projectId, {
            $inc: { proposalCount: 1 },
        });

        const populatedProposal = await Proposal.findById(proposal._id)
            .populate("freelancer", "firstName lastName email profileImage professionalTitle");

        return res.status(201).json({
            success: true,
            message: "Your proposal has been submitted successfully!",
            proposal: populatedProposal,
        });

    } catch (error) {
        console.error("Create proposal error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted a proposal for this project.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit proposal. Please try again.",
        });
    }
};


// CLIENT: GET PROPOSALS FOR THEIR PROJECT
exports.getProjectProposals = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.projectId,
            client: req.user._id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found.",
            });
        }

        const proposals = await Proposal.find({
            project: project._id,
        })
            .populate(
                "freelancer",
                "firstName lastName email phone location profileImage professionalTitle experience portfolioWebsite skills about"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            proposals,
        });

    } catch (error) {
        console.error("Get project proposals error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch proposals.",
        });
    }
};

exports.checkMyProposal = async (req, res) => {
    try {
        const proposal = await Proposal.findOne({
            project: req.params.projectId,
            freelancer: req.user._id,
        });

        return res.status(200).json({
            success: true,
            hasSubmitted: !!proposal,
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Unable to check proposal status.",
        });
    }
};


// FREELANCER: GET ALL MY SUBMITTED PROPOSALS
exports.getMyProposals = async (req, res) => {
    try {
        const proposals = await Proposal.find({
            freelancer: req.user._id,
        })
            .populate({
                path: "project",
                populate: {
                    path: "client",
                    select: "firstName lastName companyName profileImage",
                },
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            proposals,
        });

    } catch (error) {
        console.error("Get my proposals error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your proposals.",
        });
    }
};


// FREELANCER: GET ONE PROPOSAL DETAILS
exports.getMyProposalDetails = async (req, res) => {
    try {
        const proposal = await Proposal.findOne({
            _id: req.params.proposalId,
            freelancer: req.user._id,
        }).populate({
            path: "project",
            populate: {
                path: "client",
                select: "firstName lastName companyName email phone location profileImage",
            },
        });

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Proposal not found.",
            });
        }

        return res.status(200).json({
            success: true,
            proposal,
        });

    } catch (error) {
        console.error("Get my proposal details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch proposal details.",
        });
    }
};



// CLIENT: ACCEPT A FREELANCER PROPOSAL
// CLIENT: ACCEPT A FREELANCER PROPOSAL
exports.acceptProposal = async (req, res) => {
    try {
        const { proposalId } = req.params;

        const proposal = await Proposal.findById(proposalId);

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Proposal not found.",
            });
        }

        const project = await Project.findOne({
            _id: proposal.project,
            client: req.user._id,
        });

        if (!project) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage this proposal.",
            });
        }

        if (proposal.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This proposal has already been processed.",
            });
        }

        if (project.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "This project is no longer accepting proposals.",
            });
        }

        // Accept selected proposal
        proposal.status = "accepted";
        await proposal.save();

        // Assign freelancer and start project
        project.status = "in-progress";
        project.assignedFreelancer = proposal.freelancer;
        project.progress = 0;
        project.developmentProgress = 0;
        project.progressHistory = [];
        project.paymentStatus = "pending";
        project.payment = undefined;

        await project.save();

        // Reject all other pending proposals
        await Proposal.updateMany(
            {
                project: proposal.project,
                _id: { $ne: proposal._id },
                status: "pending",
            },
            {
                $set: { status: "rejected" },
            }
        );

        const updatedProject = await Project.findById(project._id)
            .populate(
                "assignedFreelancer",
                "firstName lastName email profileImage"
            );

        return res.status(200).json({
            success: true,
            message: "Proposal accepted successfully. Project is now in progress.",
            proposal,
            project: updatedProject,
        });

    } catch (error) {
        console.error("Accept proposal error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to accept proposal.",
        });
    }
};

// CLIENT: REJECT A FREELANCER PROPOSAL
exports.rejectProposal = async (req, res) => {
    try {
        const { proposalId } = req.params;

        const proposal = await Proposal.findById(proposalId);

        if (!proposal) {
            return res.status(404).json({
                success: false,
                message: "Proposal not found.",
            });
        }

        // Verify project ownership.
        const project = await Project.findOne({
            _id: proposal.project,
            client: req.user._id,
        });

        if (!project) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage this proposal.",
            });
        }

        if (proposal.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This proposal has already been processed.",
            });
        }

        proposal.status = "rejected";
        await proposal.save();

        return res.status(200).json({
            success: true,
            message: "Proposal rejected successfully.",
            proposal,
        });

    } catch (error) {
        console.error("Reject proposal error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reject proposal.",
        });
    }
};

