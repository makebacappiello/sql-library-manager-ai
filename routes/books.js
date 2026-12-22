const express = require("express");
const { Book } = require("../models");
//op docs: https://sequelize.org/docs/v6/core-concepts/model-querying-basics/#Operators
const { Op } = require("sequelize");

const router = express.Router();

//show all books, with search and pages
router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    //find matching books for this page, plus the total count
    const { count, rows } = await Book.findAndCountAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${search}%` } },
          { author: { [Op.like]: `%${search}%` } },
          { genre: { [Op.like]: `%${search}%` } },
          { first_published: { [Op.like]: `%${search}%` } },
        ],
      },
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    res.render("books/all_books", { books: rows, search, page, totalPages });
  } catch (error) {
    next(error);
  }
});

//show the new book form
router.get("/new", (req, res) => {
  res.render("books/new_book", { book: {} });
});

//show one book's update form, or a 404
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

//save changes to a book
router.put("/:id", async (req, res, next) => {
  try {
    const book = await Book.findByPk(req.params.id);

    if (book) {
      await book.update(req.body);
      res.redirect("/books");
    } else {
      const error = new Error("Book not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    //show the form again with error messages
    if (error.name === "SequelizeValidationError") {
      req.body.id = req.params.id;
      res.render("books/update_book", { errors: error.errors, book: req.body });
    } else {
      next(error);
    }
  }
});

//save a new book
router.post("/new", async (req, res, next) => {
  try {
    await Book.create(req.body);
    res.redirect("/books");
  } catch (error) {
    //show the form again with error messages
    if (error.name === "SequelizeValidationError") {
      res.render("books/new_book", { errors: error.errors, book: req.body });
    } else {
      next(error);
    }
  }
});

module.exports = router;
