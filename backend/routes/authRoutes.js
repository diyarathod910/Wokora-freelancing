
const express = require("express");
const router = express.Router();

const {
  signup,
  googleSignup,
  login
} = require("../controllers/authController");

router.post("/signup", signup);
router.post("/google", googleSignup);
router.post("/login", login);

module.exports = router;
