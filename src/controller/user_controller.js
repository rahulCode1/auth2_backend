const User = require("../model/user_model");
const HttpError = require("../../utils/http_error");

const verifyLogin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user: formatUser(user) });
  } catch (error) {
    console.error("GetMe Error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = { verifyLogin };
