
const express = require("express");
const router = express.Router();

const {
    getFreelancerProfile,
    updateFreelancerProfile,
    getAllFreelancers,
} = require("../controllers/freelancerController");

const { protect, authorize } = require("../middleware/authMiddleware");

// PUBLIC: Get freelancers for homepage
router.get("/", getAllFreelancers);

// Both routes require a logged-in freelancer
router.get(
    "/profile",
    protect,
    authorize("freelancer"),
    getFreelancerProfile
);

router.put(
    "/profile",
    protect,
    authorize("freelancer"),
    updateFreelancerProfile
);

module.exports = router;
