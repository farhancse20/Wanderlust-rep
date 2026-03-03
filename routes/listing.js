const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingsController = require("../controllers/listings.js");
const multer = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router.route("/")
  .get(wrapAsync(listingsController.index)) //Index Route
  .post(
    isLoggedIn,
    upload.single('listing[image]'), 
    validateListing, 
    wrapAsync(listingsController.createListing)); //Create Route 

router.route("/new") //New Route
  .get(isLoggedIn, listingsController.renderNewForm);

router.route("/:id")
  .get(wrapAsync(listingsController.showListing)) //Show Route
  .put(isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
    validateListing, 
    wrapAsync(listingsController.updateListing)) //Update Route
  .delete(isLoggedIn, isOwner, wrapAsync(listingsController.destroyListing)); //Delete Route

router.route("/:id/edit") //Edit Route
  .get(isLoggedIn, isOwner, wrapAsync(listingsController.renderEditForm));


// //Index Route
// router.get(
//   "/", wrapAsync(listingsController.index));
  
// //New Route
// router.get("/new", isLoggedIn, listingsController.renderNewForm);

// //Show Route
// router.get("/:id", wrapAsync(listingsController.showListing));

// //Create Route
// router.post("/", isLoggedIn, validateListing, wrapAsync(listingsController.createListing));

// //Edit Route
// router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingsController.renderEditForm));

// //Update Route
// router.put("/:id", isLoggedIn, isOwner, validateListing, wrapAsync(listingsController.updateListing));

// //Delete Route
// router.delete("/:id", isLoggedIn, isOwner, wrapAsync(listingsController.destroyListing));

module.exports = router;
