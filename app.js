var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");

//routers and method-override
var indexRouter = require("./routes/index");
var booksRouter = require("./routes/books");
var methodOverride = require("method-override");
var usersRouter = require("./routes/users");
var patronsRouter = require("./routes/patrons");
const loansRouter = require("./routes/loans");

var app = express();

//connect to the database
const { sequelize } = require("./models");

(async () => {
  try {
    await sequelize.sync();
    console.log("Database synced successfully.");

    await sequelize.authenticate();
    console.log(
      "Connection to the database has been established successfully."
    );
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
})();

//use pug for the views
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug");

//middleware
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
//lets forms send put requests with ?_method=PUT
app.use(methodOverride("_method"));

//routes
app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/books", booksRouter);
app.use("/patrons", patronsRouter);
app.use("/loans", loansRouter);

//404 handler for pages that don't exist
app.use(function (req, res, next) {
  const error = new Error("The requested resource could not be found.");
  error.status = 404;
  next(error);
});

//global error handler
app.use(function (err, req, res, next) {
  //use 500 and a friendly message if none were set
  if (!err.status) {
    err.status = 500;
  }
  if (!err.message) {
    err.message = "An unexpected error occurred on the server.";
  }

  console.error(`Error Status: ${err.status}, Message: ${err.message}`);

  res.status(err.status);
  res.render("error", { err });
});

module.exports = app;
