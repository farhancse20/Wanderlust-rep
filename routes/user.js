const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");

// route for signup form
router.get("/signup", userController.renderSignupForm);

// route for signup logic
router.post(
  "/signup", 
  wrapAsync(userController.signup));

// route for login form  
router.get("/login", userController.renderLoginForm);

// route for login logic
router.post("/login", 
  saveRedirectUrl,
    passport.authenticate("local", {
            failureFlash: true, 
            failureRedirect: "/login"}), 
  userController.login
);

// route for logout logic
router.get("/logout", userController.logout);

module.exports = router;