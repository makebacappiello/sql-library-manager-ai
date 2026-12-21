const express = require("express");
const router = express.Router();
const Loan = require("../models").Loan;
const Book = require("../models").Book;
const Patron = require("../models").Patron;

// GET all loans
router.get("/", async (req, res, next) => {
  try {
    // Find all loans and include associated Book and Patron models
    const loans = await Loan.findAll({
      include: [Book, Patron],
    });

    // Render the loans view with the loans data
    res.render("loans/all_loans", { loans });
  } catch (error) {
    // Pass the error to the error handler
    next(error);
  }
});

module.exports = router;
