var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

var indexRouter = require("./routes/index");
var booksRouter = require("./routes/books");
var methodOverride = require("method-override");
var usersRouter = require("./routes/users");
var patronsRouter = require("./routes/patrons");
const loansRouter = require("./routes/loans");

var app = express();

// Import the sequelize instance
const { sequelize } = require("./models");

// IIFE to sync and connect to the database
(async () => {
  try {
    // Sync the models with the database
    await sequelize.sync();
    console.log("Database synced successfully.");

    // Authenticate the connection
    await sequelize.authenticate();
    console.log(
      "Connection to the database has been established successfully."
    );
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
})();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method")); // Use method-override middleware

app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/books", booksRouter);
app.use("/patrons", patronsRouter);
app.use("/loans", loansRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  const error = new Error("The requested resource could not be found.");
  error.status = 404;
  next(error);
});

// error handler
app.use(function (err, req, res, next) {
  // If the error has no status, give it 500
  if (!err.status) {
    err.status = 500;
  }
  // If the error has no message, give it a friendly one
  if (!err.message) {
    err.message = "An unexpected error occurred on the server.";
  }

  // Print the status and message in the terminal
  console.error(`Error Status: ${err.status}, Message: ${err.message}`);

  // Show the error page and hand the error to it
  res.status(err.status);
  res.render("error", { err });
});

module.exports = app;
