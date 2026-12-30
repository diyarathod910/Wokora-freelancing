const express = require("express");
const router = express.Router();

const {
    getOrCreateConversation,
    getMessages,
    getMyConversations,
} = require("../controllers/chatController");

const {
    protect,
} = require("../middleware/authMiddleware");

router.get(
    "/project/:projectId",
    protect,
    getOrCreateConversation
);

router.get(
    "/:conversationId/messages",
    protect,
    getMessages
);

router.get("/my", protect, getMyConversations);

module.exports = router;