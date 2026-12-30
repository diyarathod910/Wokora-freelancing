
const User = require("../models/User");

// GET FREELANCER PROFILE
exports.getFreelancerProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Freelancer not found",
            });
        }

        if (user.role !== "freelancer") {
            return res.status(403).json({
                success: false,
                message: "Only freelancers can access this profile",
            });
        }

        const profile = {
            fullName: `${user.firstName} ${user.lastName}`.trim(),
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone || "",
            location: user.location || "",
            profileImage: user.profileImage || "",
            professionalTitle: user.professionalTitle || "",
            experience: user.experience || "",
            portfolioWebsite: user.portfolioWebsite || "",
            hourlyRate: user.hourlyRate || 0,
            about: user.about || "",
            skills: user.skills || [],

            // These are placeholders until project/review
            // collections are connected.
            projects: 0,
            rating: 0,
        };

        return res.status(200).json({
            success: true,
            profile,
        });
    } catch (error) {
        console.error("Get freelancer profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch freelancer profile",
        });
    }
};


// UPDATE FREELANCER PROFILE
exports.updateFreelancerProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Freelancer not found",
            });
        }

        if (user.role !== "freelancer") {
            return res.status(403).json({
                success: false,
                message: "Only freelancers can update this profile",
            });
        }

        const {
            fullName,
            email,
            phone,
            location,
            professionalTitle,
            experience,
            portfolioWebsite,
            hourlyRate,
            about,
            skills,
        } = req.body;

        // Validate name
        if (typeof fullName !== "string" || !fullName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Full name is required",
            });
        }

        // Validate email
        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address",
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Check whether another account already uses this email
        const existingUser = await User.findOne({
            email: cleanEmail,
            _id: { $ne: user._id },
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "This email address is already registered",
            });
        }

        // Validate phone number
        if (phone && typeof phone !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number",
            });
        }

        if (phone) {
            const digits = phone.replace(/\D/g, "");

            if (digits.length < 7 || digits.length > 15) {
                return res.status(400).json({
                    success: false,
                    message: "Enter a valid phone number",
                });
            }
        }

        // Validate hourly rate
        const rate = Number(hourlyRate);

        if (
            hourlyRate !== undefined &&
            hourlyRate !== "" &&
            (!Number.isFinite(rate) || rate < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid hourly rate",
            });
        }

        // Validate about section
        if (about && about.length > 1500) {
            return res.status(400).json({
                success: false,
                message: "About section cannot exceed 1500 characters",
            });
        }

        // Validate skills
        if (skills !== undefined && !Array.isArray(skills)) {
            return res.status(400).json({
                success: false,
                message: "Skills must be an array",
            });
        }

        const cleanSkills = Array.isArray(skills)
            ? [...new Set(
                skills
                    .filter((skill) => typeof skill === "string")
                    .map((skill) => skill.trim())
                    .filter(Boolean)
            )]
            : user.skills;

        // Split full name into first and last name
        const nameParts = fullName.trim().split(/\s+/);

        user.firstName = nameParts[0];
        user.lastName = nameParts.slice(1).join(" ") || nameParts[0];

        user.email = cleanEmail;
        user.phone = phone?.trim() || "";
        user.location = location?.trim() || "";

        user.professionalTitle = professionalTitle?.trim() || "";
        user.experience = experience?.trim() || "";
        user.portfolioWebsite = portfolioWebsite?.trim() || "";
        user.hourlyRate = hourlyRate === "" || hourlyRate === undefined ? 0 : rate;
        user.about = about?.trim() || "";
        user.skills = cleanSkills;

        await user.save();

        const profile = {
            fullName: `${user.firstName} ${user.lastName}`.trim(),
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            location: user.location,
            profileImage: user.profileImage || "",
            professionalTitle: user.professionalTitle,
            experience: user.experience,
            portfolioWebsite: user.portfolioWebsite,
            hourlyRate: user.hourlyRate,
            about: user.about,
            skills: user.skills,
            projects: 0,
            rating: 0,
        };

        return res.status(200).json({
            success: true,
            message: "Freelancer profile updated successfully",
            profile,
        });
    } catch (error) {
        console.error("Update freelancer profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update freelancer profile",
        });
    }
};

// GET REGISTERED FREELANCERS FOR HOMEPAGE
exports.getAllFreelancers = async (req, res) => {
    try {
        const freelancers = await User.find({ role: "freelancer" })
            .select("firstName lastName profileImage about")
            .sort({ createdAt: -1 })
            .limit(6)
            .lean();

        return res.status(200).json({
            success: true,
            freelancers,
        });

    } catch (error) {
        console.error("Get freelancers error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch freelancers",
        });
    }
};