
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const projectSchema = new mongoose.Schema(
    {
        projectId: {
            type: String,
            unique: true,
            default: () => `PRJ-${randomUUID().slice(0, 8).toUpperCase()}`,
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        projectTitle: {
            type: String,
            required: true,
            trim: true,
        },

        companyOrganization: {
            type: String,
            required: true,
            trim: true,
        },

        projectDescription: {
            type: String,
            required: true,
            trim: true,
        },

        minBudget: {
            type: Number,
            required: true,
            min: 0,
        },

        maxBudget: {
            type: Number,
            required: true,
            min: 0,
        },

        projectDeadline: {
            type: Date,
            required: true,
        },

        proposalCount: {
            type: Number,
            default: 0,
        },

        status: {
            type: String,
            enum: ["active", "in-progress", "completed", "cancelled"],
            default: "active",
        },
        assignedFreelancer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        developmentProgress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100
        },

        progressHistory: [
            {
                percentage: {
                    type: Number,
                    required: true
                },
                updatedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],

        paymentStatus: {
            type: String,
            enum: ["pending", "paid"],
            default: "pending"
        },

        payment: {
            amount: Number,
            paidAt: Date,
            paymentMethod: {
                type: String,
                default: "demo"
            },
            transactionId: String
        }
    },
    { timestamps: true }


);



module.exports = mongoose.model("Project", projectSchema);
