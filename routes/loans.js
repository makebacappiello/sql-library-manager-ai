const express = require("express");
const router = express.Router();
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

module.exports = router;
