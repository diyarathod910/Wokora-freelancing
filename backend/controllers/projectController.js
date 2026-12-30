
const Project = require("../models/Project");
const Proposal = require("../models/Proposal");

// POST A NEW PROJECT
exports.createProject = async (req, res) => {
    try {
        const {
            projectTitle,
            companyOrganization,
            projectDescription,
            minBudget,
            maxBudget,
            projectDeadline,
        } = req.body;

        // Required field validation
        if (
            !projectTitle?.trim() ||
            !companyOrganization?.trim() ||
            !projectDescription?.trim() ||
            minBudget === undefined ||
            maxBudget === undefined ||
            !projectDeadline
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields.",
            });
        }

        // Budget validation
        const min = Number(minBudget);
        const max = Number(maxBudget);

        if (
            !Number.isFinite(min) ||
            !Number.isFinite(max) ||
            min < 0 ||
            max < 0
        ) {
            return res.status(400).json({
                message: "Please enter valid budget amounts.",
            });
        }

        if (min > max) {
            return res.status(400).json({
                message: "Minimum budget cannot exceed maximum budget.",
            });
        }

        // Deadline validation
        const deadline = new Date(projectDeadline);

        if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
            return res.status(400).json({
                message: "Please select a future project deadline.",
            });
        }

        // Create project
        const project = await Project.create({
            client: req.user._id,
            projectTitle: projectTitle.trim(),
            companyOrganization: companyOrganization.trim(),
            projectDescription: projectDescription.trim(),
            minBudget: min,
            maxBudget: max,
            projectDeadline: deadline,
        });

        return res.status(201).json({
            success: true,
            message: "Project posted successfully!",
            project,
        });
    } catch (error) {
        console.error("Create project error:", error);

        return res.status(500).json({
            message: "Unable to post project. Please try again.",
        });
    }
};

// GET PROJECTS POSTED BY LOGGED-IN CLIENT
exports.getClientProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            client: req.user._id,
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            projects,
        });
    } catch (error) {
        console.error("Get projects error:", error);

        res.status(500).json({
            message: "Unable to fetch projects.",
        });
    }
};

// GET SINGLE PROJECT DETAILS
exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            client: req.user._id,
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found.",
            });
        }

        res.status(200).json({
            success: true,
            project,
        });
    } catch (error) {
        console.error("Get project details error:", error);

        res.status(500).json({
            message: "Unable to fetch project details.",
        });
    }
};

// GET ALL OPEN PROJECTS FOR FREELANCERS
exports.getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .populate("client", "firstName lastName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            projects,
        });
    } catch (error) {
        console.error("Get all projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch projects.",
        });
    }
};


// GET SINGLE PROJECT DETAILS FOR FREELANCER
exports.getFreelancerProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("client", "firstName lastName email companyName profileImage");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found.",
            });
        }

        return res.status(200).json({
            success: true,
            project,
        });
    } catch (error) {
        console.error("Get freelancer project details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch project details.",
        });
    }
};



// UPDATE PROJECT DEVELOPMENT PROGRESS (FREELANCER)
exports.updateProjectProgress = async (req, res) => {
    try {
        const { percentage } = req.body;

        const allowedPercentages = [0, 25, 50, 75, 100];

        if (!allowedPercentages.includes(Number(percentage))) {
            return res.status(400).json({
                success: false,
                message: "Invalid progress percentage."
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        // Only the assigned freelancer can update progress
        if (
            !project.assignedFreelancer ||
            project.assignedFreelancer.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this project."
            });
        }

        const newPercentage = Number(percentage);
        const currentPercentage = project.developmentProgress || 0;

        // Progress cannot move backwards
        if (newPercentage < currentPercentage) {
            return res.status(400).json({
                success: false,
                message: "Project progress cannot move backwards."
            });
        }

        if (newPercentage === currentPercentage) {
            return res.status(400).json({
                success: false,
                message: "This progress percentage is already selected."
            });
        }

        if (project.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "Payment has already been completed."
            });
        }

        project.developmentProgress = newPercentage;

        project.progressHistory.push({
            percentage: newPercentage,
            updatedAt: new Date()
        });

        if (newPercentage === 100) {
            project.status = "completed";
        } else {
            project.status = "in-progress";
        }

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project progress updated successfully.",
            project
        });

    } catch (error) {
        console.error("Update project progress error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update project progress."
        });
    }
};

// CLIENT MAKES DEMO PAYMENT AFTER PROJECT COMPLETION
exports.makeDemoPayment = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            client: req.user._id,
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found.",
            });
        }

        if (project.developmentProgress !== 100) {
            return res.status(400).json({
                success: false,
                message: "Payment is available only after project completion.",
            });
        }

        if (project.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "Payment has already been completed.",
            });
        }

        // Get the accepted proposal to determine the payment amount
        const acceptedProposal = await Proposal.findOne({
            project: project._id,
            status: "accepted",
        });

        if (!acceptedProposal) {
            return res.status(400).json({
                success: false,
                message: "No accepted proposal found for this project.",
            });
        }

        const amount = Number(acceptedProposal.bidAmount);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment amount.",
            });
        }

        // Demo payment: no real money is transferred
        project.paymentStatus = "paid";
        project.payment = {
            amount,
            paidAt: new Date(),
            paymentMethod: "demo",
            transactionId: `DEMO-${Date.now()}`,
        };

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Demo payment completed successfully!",
            project,
        });
    } catch (error) {
        console.error("Demo payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to complete payment.",
        });
    }
};

// FREELANCER: GET OVERVIEW DASHBOARD STATISTICS
exports.getFreelancerOverviewStats = async (req, res) => {
    try {
        const freelancerId = req.user._id;

        // Get projects assigned to this freelancer
        const myProjects = await Project.find({
            assignedFreelancer: freelancerId,
        });

        // Calculate project statistics
        const activeProjects = myProjects.filter(
            (project) => project.status === "in-progress"
        ).length;

        const completedProjects = myProjects.filter(
            (project) => project.status === "completed"
        ).length;

        // Calculate earnings from completed payments
        const totalEarnings = myProjects
            .filter((project) => project.paymentStatus === "paid")
            .reduce(
                (total, project) =>
                    total + (Number(project.payment?.amount) || 0),
                0
            );

        // Count pending proposals submitted by this freelancer
        const pendingProposals = await Proposal.countDocuments({
            freelancer: freelancerId,
            status: "pending",
        });

        return res.status(200).json({
            success: true,
            stats: {
                totalEarnings,
                activeProjects,
                pendingProposals,
                completedProjects,
            },
        });

    } catch (error) {
        console.error("Freelancer overview stats error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch freelancer dashboard statistics.",
        });
    }
};
