
const express = require("express");
const router = express.Router();

const {
    createProposal,
    getProjectProposals,
    checkMyProposal,
    getMyProposals,
    getMyProposalDetails,
    acceptProposal,
    rejectProposal,
} = require("../controllers/proposalController");

const {
    protect,
    authorize,
} = require("../middleware/authMiddleware");

// Freelancer submits a proposal
router.post(
    "/",
    protect,
    authorize("freelancer"),
    createProposal
);

// Client views proposals for their project
router.get(
    "/project/:projectId",
    protect,
    authorize("client"),
    getProjectProposals
);

router.get(
    "/project/:projectId/mine",
    protect,
    authorize("freelancer"),
    checkMyProposal
);

// Freelancer gets all their submitted proposals
router.get(
    "/my",
    protect,
    authorize("freelancer"),
    getMyProposals
);

// Freelancer gets one proposal's details
router.get(
    "/my/:proposalId",
    protect,
    authorize("freelancer"),
    getMyProposalDetails
);

// Client accepts a freelancer proposal
router.patch(
    "/:proposalId/accept",
    protect,
    authorize("client"),
    acceptProposal
);

// Client rejects a freelancer proposal
router.patch(
    "/:proposalId/reject",
    protect,
    authorize("client"),
    rejectProposal
);

module.exports = router;
