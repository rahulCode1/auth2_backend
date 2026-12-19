const express = require("express");
const router = express.Router();
const { verifyLogin } = require("../controller/user_controller");
const authMiddleware = require("../../middleware/auth_check");

router.get("/me", authMiddleware, verifyLogin);

module.exports = router;
