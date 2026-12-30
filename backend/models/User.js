
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    role: {
      type: String,
      enum: ["client", "freelancer", "admin"],
      default: "client",
      required: true,
    },

    provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
      required: true,
    },

    firebaseUid: {
      type: String,
      sparse: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    // Common fields
    phone: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    // Client fields
    companyName: {
      type: String,
      default: "",
    },

    companyWebsite: {
      type: String,
      default: "",
    },

    clientType: {
      type: String,
      enum: ["individual", "startup", "small business", "company", "agency", ""],
      default: "",
    },

    industry: {
      type: String,
      default: "",
    },

    projectBudget: {
      type: Number,
      default: 0,
    },

    // Common About section
    about: {
      type: String,
      default: "",
    },

    // Freelancer fields
    professionalTitle: {
      type: String,
      default: "",
      trim: true,
    },

    experience: {
      type: String,
      default: "",
      trim: true,
    },

    portfolioWebsite: {
      type: String,
      default: "",
      trim: true,
    },

    hourlyRate: {
      type: Number,
      default: 0,
      min: 0,
    },

    skills: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
