const express = require("express");
const { Book } = require("../models");

const router = express.Router();

// GET all books
router.get("/", async (req, res, next) => {
  //show the list of books.
  try {
    const books = await Book.findAll();
    //rendering the view:
    res.render("books/all_books", { books });
  } catch (error) {
    //pass the error to the error handler.
    next(error);
  }
});

//Get the form to create a new book
router.get("/new", (req, res) => {
  res.render("books/new_book", { book: {} });
});

//Post the new book to the database
router.post("/new", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.redirect("/books");
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // If validation error, render the form again with the error messages
      res.render("books/new_book", { errors: error.errors, book: req.body });
    } else {
      next(error);
    }
  }
});

module.exports = router;
