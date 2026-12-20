const express = require("express");
const router = express.Router();
const Patron = require("../models").Patron;

// GET all patrons
router.get("/", async (req, res, next) => {
  try {
    const patrons = await Patron.findAll();
    res.render("patrons/all_patrons", { patrons });
  } catch (error) {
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

module.exports = router;
