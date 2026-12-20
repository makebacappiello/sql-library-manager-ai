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

//Get the form to edit a book
router.get("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (book) {
      res.render("books/update_book", { book });
    } else {
      const error = new Error("Book not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

//Update the book in the database
router.put("/:id", async (req, res, next) => {
  try {
    // Find the book by its ID
    const book = await Book.findByPk(req.params.id);

    if (book) {
      // If the book is found, update it with req.body
      await book.update(req.body);
      res.redirect("/books"); // Redirect to /books after successful update
    } else {
      // If the book is not found, create a 404 error
      const error = new Error("Book not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // If validation error, render the form again with error messages
      req.body.id = req.params.id; // Preserve the book ID for the form's action
      res.render("books/update_book", { errors: error.errors, book: req.body });
    } else {
      // Pass other errors to the error handler
      next(error);
    }
  }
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
