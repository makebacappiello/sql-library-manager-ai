const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const Loan = require("../models").Loan;
const Book = require("../models").Book;
const Patron = require("../models").Patron;

//make a YYYY-MM-DD date from the local clock, plus any extra days
function generateDate(daysToAdd = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

//show all loans, with search and pages
router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    //search by book title or patron name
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

    const totalPages = Math.ceil(count / limit);

    res.render("loans/all_loans", { loans: rows, search, page, totalPages });
  } catch (error) {
    next(error);
  }
});

//show loans that are still out
router.get("/active", async (req, res, next) => {
  try {
    const loans = await Loan.findAll({
      where: { returned_on: null },
      include: [Book, Patron],
    });
    res.render("loans/active_loans", { loans });
  } catch (error) {
    next(error);
  }
});

//show loans that are still out and past their return date
router.get("/overdue", async (req, res, next) => {
  try {
    const today = generateDate();
    const loans = await Loan.findAll({
      where: {
        returned_on: null,
        return_by: { [Op.lt]: today },
      },
      include: [Book, Patron],
    });
    res.render("loans/overdue_loans", { loans });
  } catch (error) {
    next(error);
  }
});

//show the new loan form
router.get("/new", async (req, res, next) => {
  try {
    //only books that are not checked out, a to z
    const activeLoans = await Loan.findAll({
      where: { returned_on: null },
    });
    const loanedBookIds = activeLoans.map((loan) => loan.book_id);
    const books = await Book.findAll({
      where: { id: { [Op.notIn]: loanedBookIds } },
      order: [["title", "ASC"]],
    });

    //all patrons, by library id
    const patrons = await Patron.findAll({
      order: [["library_id", "ASC"]],
    });

    res.render("loans/new_loan", { books, patrons });
  } catch (error) {
    next(error);
  }
});

//save a new loan
router.post("/new", async (req, res, next) => {
  try {
    //check that the book and patron really exist
    const book = await Book.findByPk(req.body.book_id);
    const patron = await Patron.findByPk(req.body.patron_id);

    //if not, show the form again with error messages
    if (!book || !patron) {
      const activeLoans = await Loan.findAll({
        where: { returned_on: null },
      });
      const loanedBookIds = activeLoans.map((loan) => loan.book_id);
      const books = await Book.findAll({
        where: { id: { [Op.notIn]: loanedBookIds } },
        order: [["title", "ASC"]],
      });
      const patrons = await Patron.findAll({
        order: [["library_id", "ASC"]],
      });

      const errors = [];
      if (!book) errors.push({ message: "Please choose a valid book" });
      if (!patron) errors.push({ message: "Please choose a valid patron" });

      return res.render("loans/new_loan", { books, patrons, errors });
    }

    //loaned today, due back in 7 days
    req.body.loaned_on = generateDate();
    req.body.return_by = generateDate(7);

    await Loan.create(req.body);
    res.redirect("/loans");
  } catch (error) {
    next(error);
  }
});

//show the return book form, or a 404
router.get("/:id/return", async (req, res, next) => {
  try {
    const loan = await Loan.findByPk(req.params.id, {
      include: [Book, Patron],
    });
    const today = generateDate();

    if (loan) {
      res.render("loans/return_book", { loan, today });
    } else {
      const error = new Error("Loan not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

//mark a loan as returned today
router.post("/:id/return", async (req, res, next) => {
  try {
    const loan = await Loan.findByPk(req.params.id);

    if (loan) {
      await loan.update({ returned_on: generateDate() });
      res.redirect("/loans");
    } else {
      const error = new Error("Loan not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;
