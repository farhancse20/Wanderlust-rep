if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
};


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dburl = process.env.ATLASDB_URL;

main()     // invoking the main function
.then(() => {
  console.log("connected to DB");
})
.catch((err) => {
  console.log(err);
});

async function main() {
  await mongoose.connect(dburl, {
  tlsAllowInvalidCertificates: true
});// main function is decleared to connect to the database
}

app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

const store = new MongoStore({
  mongoUrl: dburl,
  touchAfter: 24 * 60 * 60,
  collectionName: 'sessions', // Explicit collection name
});

store.on("error", (e) => {
  console.log("Session store error", e);
});


const sessionOptions = {
  store,
  secret: process.env.SECRET,
  resave: false,
  saveUninitialized: false,
  cookie:{
    expires: 1000 * 60 * 60 * 24 * 3,
    maxAge: 1000 * 60 * 60 * 24 * 3,
    httpOnly: true
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  console.log(res.locals.success);
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

app.get("/clear-sessions", async (req, res) => {
  try {
    await mongoose.connection.collection("sessions").deleteMany({});
    res.send("Sessions cleared! Now remove this route.");
  } catch(e) {
    res.send("Error: " + e.message);
  }
});

app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});



app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  let { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).render("error.ejs", { message, err });
});



app.listen(8080, () => {
  console.log("server is listening to port 8080");
});

