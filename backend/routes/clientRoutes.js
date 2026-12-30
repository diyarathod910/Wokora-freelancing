
const express = require("express");
const router = express.Router();

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

const {
  getClientProfile,
  updateClientProfile,
} = require("../controllers/clientController");

router.get(
  "/profile",
  protect,
  authorize("client"),
  getClientProfile
);

router.put(
  "/profile",
  protect,
  authorize("client"),
  updateClientProfile
);

module.exports = router;
