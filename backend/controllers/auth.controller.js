const authService = require("../services/auth.service");
const passport = require("passport");

/**
 * Register user + org
 */
const register = async (req, res) => {
  try {
    const user = await authService.register(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const tokens = await authService.login(req.body);
    res.status(200).json({ success: true, data: tokens });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

/**
 * START Google OAuth
 */
const googleAuth = passport.authenticate("google", {
  scope: ["profile", "email"],
});

/**
 * GOOGLE CALLBACK
 */
const googleCallback = (req, res, next) => {
  passport.authenticate("google", { session: false }, (err, data) => {
    if (err || !data) {
      return res.redirect("http://localhost:5173/login");
    }

    const { token } = data;

    // Send token to frontend
    return res.redirect(
      `http://localhost:5173/login?token=${token}`
    );
  })(req, res, next);
};

module.exports = {
  register,
  login,
  googleAuth,
  googleCallback,
};