const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

module.exports = (io) => {
  // Authenticate every socket connection using the same JWT secret
  // used by your existing generateToken/authMiddleware.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required."));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const userId = decoded.id || decoded._id || decoded.userId;

      if (!userId) {
        return next(new Error("Invalid authentication token."));
      }

      const user = await User.findById(userId).select("-password");

      if (!user) {
        return next(new Error("User not found."));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid or expired token."));
    }
  });

  io.on("connection", (socket) => {
    console.log("Workora user connected:", socket.user._id);

    // Join only if the logged-in user belongs to this conversation.
    socket.on("join_conversation", async ({ conversationId }, callback) => {
      try {
        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation not found.",
          });
        }

        const userId = socket.user._id.toString();

        const allowed = [
          conversation.client.toString(),
          conversation.freelancer.toString(),
        ].includes(userId);

        if (!allowed) {
          return callback?.({
            success: false,
            message: "You cannot join this conversation.",
          });
        }

        socket.join(`conversation:${conversationId}`);

        callback?.({ success: true });
      } catch (error) {
        callback?.({
          success: false,
          message: "Unable to join conversation.",
        });
      }
    });

    // Save and broadcast a message.
    socket.on("send_message", async (payload, callback) => {
      try {
        const { conversationId, text } = payload || {};
        const cleanText = typeof text === "string" ? text.trim() : "";

        if (!conversationId || !cleanText || cleanText.length > 2000) {
          return callback?.({
            success: false,
            message: "Enter a message of up to 2000 characters.",
          });
        }

        const conversation = await Conversation.findById(conversationId);

        if (!conversation) {
          return callback?.({
            success: false,
            message: "Conversation not found.",
          });
        }

        const userId = socket.user._id.toString();

        const allowed = [
          conversation.client.toString(),
          conversation.freelancer.toString(),
        ].includes(userId);

        if (!allowed) {
          return callback?.({
            success: false,
            message: "You cannot send messages here.",
          });
        }

        // Save message in MongoDB
        const newMessage = await Message.create({
          conversation: conversationId,
          sender: socket.user._id,
          message: cleanText,
          read: false
        });

        // Update conversation's latest message
        conversation.lastMessage = cleanText;
        conversation.lastMessageAt = new Date();
        await conversation.save();

        // Fetch saved message with sender details
        const savedMessage = await Message.findById(newMessage._id)
          .populate("sender", "firstName lastName profileImage");

        // Broadcast message to conversation participants
        io.to(`conversation:${conversationId}`).emit(
          "new_message",
          savedMessage
        );

        callback?.({
          success: true,
          message: savedMessage,
        });

      } catch (error) {
        console.error("Send message error:", error);

        callback?.({
          success: false,
          message: "Unable to send message.",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("Workora user disconnected:", socket.user._id);
    });
  });
};