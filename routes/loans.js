const express = require("express");
const router = express.Router();
const { Op } = require("sequelize"); // Bring in Op
const Loan = require("../models").Loan;
const Book = require("../models").Book;
const Patron = require("../models").Patron;

// GET all loans
router.get("/", async (req, res, next) => {
  try {
    const loans = await Loan.findAll({
      include: [Book, Patron],
    });
    res.render("loans/all_loans", { loans });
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
    const today = new Date().toISOString().split("T")[0];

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

module.exports = router;
