const express = require("express");
const router = express.Router();
const { Op } = require("sequelize"); // Bring in Op
const Loan = require("../models").Loan;
const Book = require("../models").Book;
const Patron = require("../models").Patron;

// Helper function to generate a date in YYYY-MM-DD format
function generateDate(daysToAdd = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// GET all loans with search and pagination
router.get("/", async (req, res, next) => {
  try {
    // Get the search term and page number
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    // Search by book title or patron name, and get one page of loans
    const { count, rows } = await Loan.findAndCountAll({
      include: [Book, Patron],
      where: {
        [Op.or]: [
          { "$Book.title$": { [Op.like]: `%${search}%` } },
          { "$Patron.first_name$": { [Op.like]: `%${search}%` } },
          { "$Patron.last_name$": { [Op.like]: `%${search}%` } },
        ],
      },
      limit,
      offset,
    });

    // Calculate the total number of pages
    const totalPages = Math.ceil(count / limit);

    res.render("loans/all_loans", { loans: rows, search, page, totalPages });
  } catch (error) {
    next(error);
  }
});
// GET active loans (where returned_on is null)
router.get("/active", async (req, res, next) => {
  try {
    const loans = await Loan.findAll({
      where: {
        returned_on: null, // Find loans where returned_on is null
      },
      include: [Book, Patron],
    });
    res.render("loans/active_loans", { loans });
  } catch (error) {
    next(error);
  }
});

// GET overdue loans (where returned_on is null and return_by is less than today)
router.get("/overdue", async (req, res, next) => {
  try {
    // Get today's date as a YYYY-MM-DD string
    const today = generateDate();
    const loans = await Loan.findAll({
      where: {
        returned_on: null, // Loan has not been returned
        return_by: { [Op.lt]: today }, // Loan is overdue
      },
      include: [Book, Patron],
    });
    res.render("loans/overdue_loans", { loans });
  } catch (error) {
    next(error);
  }
});

// GET new loan form (books not checked out, patrons sorted by library_id)
router.get("/new", async (req, res, next) => {
  try {
    // Find all loans that are still out
    const activeLoans = await Loan.findAll({
      where: { returned_on: null },
    });

    // Make a list of the ids of books that are checked out
    const loanedBookIds = activeLoans.map((loan) => loan.book_id);

    // Find books that are not checked out, sorted by title
    const books = await Book.findAll({
      where: { id: { [Op.notIn]: loanedBookIds } },
      order: [["title", "ASC"]],
    });

    // Find all patrons, sorted by library_id
    const patrons = await Patron.findAll({
      order: [["library_id", "ASC"]],
    });

    res.render("loans/new_loan", { books, patrons });
  } catch (error) {
    next(error);
  }
});

// POST create new loan
router.post("/new", async (req, res, next) => {
  try {
    // Find the book and patron by their IDs
    const book = await Book.findByPk(req.body.book_id);
    const patron = await Patron.findByPk(req.body.patron_id);

    // If either book or patron is not found, show the form again with an error
    if (!book || !patron) {
      // Find all loans that are still out
      const activeLoans = await Loan.findAll({
        where: { returned_on: null },
      });

      // Make a list of the ids of books that are checked out
      const loanedBookIds = activeLoans.map((loan) => loan.book_id);

      // Find books that are not checked out, sorted by title
      const books = await Book.findAll({
        where: { id: { [Op.notIn]: loanedBookIds } },
        order: [["title", "ASC"]],
      });

      // Find all patrons, sorted by library_id
      const patrons = await Patron.findAll({
        order: [["library_id", "ASC"]],
      });

      const errors = [];
      if (!book) errors.push({ message: "Please choose a valid book" });
      if (!patron) errors.push({ message: "Please choose a valid patron" });

      return res.render("loans/new_loan", { books, patrons, errors });
    }

    // Get today's date
    const today = generateDate();
    // Calculate the return_by date (7 days later)
    const return_by = generateDate(7);

    // Add loaned_on and return_by to req.body
    req.body.loaned_on = today;
    req.body.return_by = return_by;

    // Create the new loan
    await Loan.create(req.body);

    // Redirect to /loans after successful creation
    res.redirect("/loans");
  } catch (error) {
    // Pass any errors to the error handler
    next(error);
  }
});

// GET return loan form
router.get("/:id/return", async (req, res, next) => {
  try {
    // Find the loan by its ID, including associated Book and Patron
    const loan = await Loan.findByPk(req.params.id, {
      include: [Book, Patron],
    });

    // Get today's date as a YYYY-MM-DD string
    const today = generateDate();
    if (loan) {
      // If the loan is found, render the return_book view
      res.render("loans/return_book", { loan, today });
    } else {
      // If the loan is not found, create a 404 error
      const error = new Error("Loan not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    // Pass any errors to the error handler
    next(error);
  }
});

// POST return book (set returned_on to today)
router.post("/:id/return", async (req, res, next) => {
  try {
    // Find the loan by its ID
    const loan = await Loan.findByPk(req.params.id);

    // Get today's date as a YYYY-MM-DD string
    const today = generateDate();
    if (loan) {
      // If the loan is found, mark it as returned today
      await loan.update({ returned_on: today });
      res.redirect("/loans");
    } else {
      // If the loan is not found, create a 404 error
      const error = new Error("Loan not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    // Pass any errors to the error handler
    next(error);
  }
});

module.exports = router;
