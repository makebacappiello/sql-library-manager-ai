const express = require("express");
const router = express.Router();
const { Op } = require("sequelize"); // Bring in Op
const Patron = require("../models").Patron;
const Loan = require("../models").Loan;
const Book = require("../models").Book;

// GET all patrons with pagination
router.get("/", async (req, res, next) => {
  try {
    // Get the search term from req.query.search or default to an empty string
    const search = req.query.search || "";

    // Get the page number from req.query.page or default to 1
    const page = parseInt(req.query.page) || 1;

    // Set the limit (number of patrons per page)
    const limit = 10;

    // Calculate the offset (how many patrons to skip)
    const offset = (page - 1) * limit;

    // Use findAndCountAll to get the total count and the patrons for this page
    const { count, rows } = await Patron.findAndCountAll({
      where: {
        [Op.or]: [
          { first_name: { [Op.like]: `%${search}%` } },
          { last_name: { [Op.like]: `%${search}%` } },
          { address: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
          { library_id: { [Op.like]: `%${search}%` } },
          { zip_code: { [Op.like]: `%${search}%` } },
        ],
      },
      limit,
      offset,
    });

    // Calculate the total number of pages
    const totalPages = Math.ceil(count / limit);

    // Render the view with patrons, search, page, and totalPages
    res.render("patrons/all_patrons", {
      patrons: rows,
      search,
      page,
      totalPages,
    });
  } catch (error) {
    // Pass the error to the error handler
    next(error);
  }
});

// GET new patron form
router.get("/new", (req, res) => {
  res.render("patrons/new_patron", { patron: {} });
});

// POST create new patron
router.post("/new", async (req, res, next) => {
  try {
    // Find the patron with the highest library_id
    const highestLibraryIdPatron = await Patron.findOne({
      order: [["library_id", "DESC"]],
    });

    // Set library_id to the highest library_id + 1
    req.body.library_id = highestLibraryIdPatron
      ? highestLibraryIdPatron.library_id + 1
      : 1;

    // Create the new patron
    await Patron.create(req.body);
    res.redirect("/patrons");
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // Render the form again with validation errors
      res.render("patrons/new_patron", {
        errors: error.errors,
        patron: req.body,
      });
    } else {
      next(error);
    }
  }
});

// GET patron by ID
router.get("/:id", async (req, res, next) => {
  try {
    // Find the patron by its ID
    const patron = await Patron.findByPk(req.params.id, {
      include: [{ model: Loan, include: [Book] }],
    });
    if (patron) {
      // Render the update patron form if the patron is found
      res.render("patrons/update_patron", { patron });
    } else {
      // If the patron is not found, create a 404 error
      const error = new Error("Patron not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

// PUT update patron by ID
router.put("/:id", async (req, res, next) => {
  try {
    // Find the patron by its ID
    const patron = await Patron.findByPk(req.params.id);

    if (patron) {
      // If the patron is found, update it with req.body
      await patron.update(req.body);
      res.redirect("/patrons"); // Redirect to /patrons after successful update
    } else {
      // If the patron is not found, create a 404 error
      const error = new Error("Patron not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      // If validation error, render the form again with error messages
      req.body.id = req.params.id; // Preserve the patron ID for the form's action
      res.render("patrons/update_patron", {
        errors: error.errors,
        patron: req.body,
      });
    } else {
      // Pass other errors to the error handler
      next(error);
    }
  }
});

module.exports = router;
