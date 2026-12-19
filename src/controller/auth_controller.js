const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const User = require("../model/user_model");

const client = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);
const HttpError = require("../../utils/http_error");

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
});

// Verify user Login or sign up

const userSignin = async (req, res, next) => {
  try {
    const { idToken } = req.body;

    if (typeof idToken !== "string" || !idToken.trim()) {
      return res.status(400).json({ message: "idToken is missing" });
    }

    const payload = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_WEB_CLIENT_ID,
    });

    if (!payload || !payload.sub || !payload.email) {
      return res
        .status(401)
        .json({ message: "Incomplete Google account payload" });
    }

    if (!payload.email_verified) {
      return res
        .status(403)
        .json({ message: "Google account email is not verified" });
    }

    const {
      sub: googleId,
      email,
      name,
      given_name: givenName,
      picture,
    } = payload;

    const displayName = name || givenName || email.split("@")[0];

    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.create({
        googleId,
        email,
        name: displayName,
        avatar: picture || "",
      });
    } else {
      user.email = email;
      user.name = displayName;
      user.avatar = picture || user.avatar;
      await user.save();
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { userSignin };
