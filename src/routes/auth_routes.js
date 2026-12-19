const express = require("express");
const router = express.Router();
const { userSignin } = require("../controller/auth_controller");


router.post("/google", userSignin);

module.exports = router;
