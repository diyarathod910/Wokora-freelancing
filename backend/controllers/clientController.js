
const User = require("../models/User");

const allowedClientTypes = [
  "individual",
  "startup",
  "small business",
  "company",
  "agency",
];

async function getClientProfile(req, res) {
  try {
    const user = req.user;

    return res.status(200).json({
      success: true,
      profile: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location: user.location,
        companyName: user.companyName,
        companyWebsite: user.companyWebsite,
        clientType: user.clientType,
        industry: user.industry,
        projectBudget: user.projectBudget,
        about: user.about,
        profileImage: user.profileImage,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch client profile.",
    });
  }
}

async function updateClientProfile(req, res) {
  try {
    const {
      firstName,
      lastName,
      phone,
      location,
      companyName,
      companyWebsite,
      clientType,
      industry,
      projectBudget,
      about,
    } = req.body;

    const fields = {
      firstName,
      lastName,
      phone,
      location,
      companyName,
      companyWebsite,
      clientType,
      industry,
      projectBudget,
      about,
    };

    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `Invalid ${key} value.`,
        });
      }
    }

    if (
      (firstName !== undefined && !firstName.trim()) ||
      (lastName !== undefined && !lastName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "First name and last name are required.",
      });
    }

    if (
      clientType !== undefined &&
      !allowedClientTypes.includes(clientType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid client type.",
      });
    }

    if (companyWebsite && companyWebsite.trim()) {
      try {
        const website = new URL(companyWebsite);
        if (!["http:", "https:"].includes(website.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid company website URL.",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: Object.fromEntries(
          Object.entries(fields)
            .filter(([, value]) => value !== undefined)
            .map(([key, value]) => [
              key,
              ["firstName", "lastName"].includes(key)
                ? value.trim()
                : value,
            ])
        ),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      profile: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        location: user.location,
        companyName: user.companyName,
        companyWebsite: user.companyWebsite,
        clientType: user.clientType,
        industry: user.industry,
        projectBudget: user.projectBudget,
        about: user.about,
        profileImage: user.profileImage,
      },
    });

  } catch (error) {
    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
}

module.exports = {
  getClientProfile,
  updateClientProfile,
};
