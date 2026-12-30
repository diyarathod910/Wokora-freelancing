
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const http = require("http");
const { Server } = require("socket.io");
const setupChatSocket = require("./sockets/chatSocket");






const app = express();


app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
  })
);

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Workora API is running.",
  });
});

app.use("/api/auth", authRoutes);

const clientRoutes = require("./routes/clientRoutes");

app.use("/api/client", clientRoutes);


const projectRoutes = require("./routes/projectRoutes");

app.use("/api/projects", projectRoutes);

const freelancerRoutes = require("./routes/freelanceroutes");

app.use("/api/freelancer", freelancerRoutes);

const proposalRoutes = require("./routes/proposalRoutes");

app.use("/api/proposals", proposalRoutes);

const chatRoutes = require("./routes/chatRoutes");
app.use("/api/chat", chatRoutes);




app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found.",
  });
});


const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

setupChatSocket(io);

async function startServer() {
  await connectDB();

  server.listen(PORT, () => {
    console.log(`Workora API running on port ${PORT}`);
  });
}

startServer();