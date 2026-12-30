
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const admin = require("../config/firebase");
const generateToken = require("../utils/generateToken");

const validRoles = ["client", "freelancer"];

function cleanName(value) {
  return typeof value === "string" ? value.trim() : "";
}

// EMAIL AND PASSWORD SIGNUP
async function signup(req, res) {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      role,
      agree,
    } = req.body;

    const cleanFirstName = cleanName(firstName);
    const cleanLastName = cleanName(lastName);
    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      !cleanFirstName ||
      !cleanLastName ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid account role.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (agree !== true) {
      return res.status(400).json({
        success: false,
        message: "Please accept the terms and privacy policy.",
      });
    }

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);


    const user = await User.create({
      firstName: cleanFirstName,
      lastName: cleanLastName,
      email: cleanEmail,
      password: hashedPassword,
      role,
      provider: "local",
      isVerified: false,
    });
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        provider: user.provider,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Signup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create your account. Please try again.",
    });
  }
}

// GOOGLE SIGNUP
async function googleSignup(req, res) {
  try {
    const { idToken, role, agree } = req.body;

    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token is required.",
      });
    }

    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid account role.",
      });
    }

    if (agree !== true) {
      return res.status(400).json({
        success: false,
        message: "Please accept the terms and privacy policy.",
      });
    }

    // Verify the token with Firebase Admin.
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    // Fetch the authoritative profile from Firebase.
    const firebaseUser = await admin
      .auth()
      .getUser(decodedToken.uid);

    if (
      !firebaseUser.email ||
      !firebaseUser.emailVerified ||
      firebaseUser.disabled
    ) {
      return res.status(403).json({
        success: false,
        message: "Please use a verified, active Google account.",
      });
    }

    const email = firebaseUser.email.trim().toLowerCase();

    const existingFirebaseUser = await User.findOne({
      firebaseUid: firebaseUser.uid,
    });

    if (existingFirebaseUser) {
      if (existingFirebaseUser.email !== email) {
        return res.status(409).json({
          success: false,
          message: "Your Google account email has changed. Contact support.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "You already have a Workora account. Please log in.",
        user: {
          id: existingFirebaseUser._id,
          firstName: existingFirebaseUser.firstName,
          lastName: existingFirebaseUser.lastName,
          email: existingFirebaseUser.email,
          role: existingFirebaseUser.role,
          provider: existingFirebaseUser.provider,
        },
      });
    }

    // Never silently link an existing password account.
    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message:
          "This email already has an account. Please log in using your existing method.",
      });
    }

    const displayName = cleanName(firebaseUser.displayName);
    const nameParts = displayName.split(/\s+/).filter(Boolean);

    const firstName = nameParts[0] || "Workora";
    const lastName = nameParts.slice(1).join(" ") || "User";



    const user = await User.create({
      firstName,
      lastName,
      email,
      role,
      provider: "google",
      firebaseUid: firebaseUser.uid,
      profileImage: firebaseUser.photoURL || "",
      isVerified: true,
    });

    const token = generateToken(user);
    return res.status(201).json({
      success: true,
      message: "Google account registered successfully.",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        provider: user.provider,
        profileImage: user.profileImage,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (
      error.code === "auth/argument-error" ||
      error.code === "auth/invalid-id-token" ||
      error.code === "auth/id-token-expired" ||
      error.code === "auth/invalid-credential"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Google sign-in. Please try again.",
      });
    }

    console.error("Google signup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Google signup failed. Please try again.",
    });
  }
}

//login
async function login(req, res) {
  try {
    const { email, password, role } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      !validRoles.includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid login details.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || user.provider !== "local") {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "You selected the wrong account type.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in. Please try again.",
    });
  }
}


module.exports = {
  signup,
  googleSignup,
  login,
};
