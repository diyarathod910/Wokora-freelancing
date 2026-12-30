
const express = require("express");
const router = express.Router();

const {
    createProject,
    getClientProjects,
    getProjectById,
    getAllProjects,
    getFreelancerProjectById,
    updateProjectProgress,
    makeDemoPayment,
    getFreelancerOverviewStats
} = require("../controllers/projectController");

const {
    protect,
    authorize,
} = require("../middleware/authMiddleware");

// CLIENT: Create a project
router.post(
    "/",
    protect,
    authorize("client"),
    createProject
);

// FREELANCER: Get all available projects
router.get(
    "/",
    protect,
    authorize("freelancer"),
    getAllProjects
);

// CLIENT: Get their own projects
router.get(
    "/my-projects",
    protect,
    authorize("client"),
    getClientProjects
);

// CLIENT: Get their own project details
router.get(
    "/:id",
    protect,
    authorize("client"),
    getProjectById
);
router.get(
    "/freelancer/overview-stats",
    protect,
    authorize("freelancer"),
    getFreelancerOverviewStats
);


router.get(
    "/freelancer/:id",
    protect,
    authorize("freelancer"),
    getFreelancerProjectById
);
// FREELANCER: Get dashboard overview statistics

router.patch(
    "/:id/progress",
    protect,
    authorize("freelancer"),
    updateProjectProgress
);
router.patch(
    "/:id/demo-payment",
    protect,
    makeDemoPayment
);

module.exports = router;
