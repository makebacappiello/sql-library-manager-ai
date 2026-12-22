const express = require("express");
const router = express.Router();
const { Op } = require("sequelize");
const Patron = require("../models").Patron;
const Loan = require("../models").Loan;
const Book = require("../models").Book;

//show all patrons, with search and pages
router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;

    //find matching patrons for this page, plus the total count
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

    const totalPages = Math.ceil(count / limit);

    res.render("patrons/all_patrons", {
      patrons: rows,
      search,
      page,
      totalPages,
    });
  } catch (error) {
    next(error);
  }
});

//show the new patron form
router.get("/new", (req, res) => {
  res.render("patrons/new_patron", { patron: {} });
});

//save a new patron
router.post("/new", async (req, res, next) => {
  try {
    //give the new patron the next library id
    const highestLibraryIdPatron = await Patron.findOne({
      order: [["library_id", "DESC"]],
    });
    req.body.library_id = highestLibraryIdPatron
      ? highestLibraryIdPatron.library_id + 1
      : 1;

    await Patron.create(req.body);
    res.redirect("/patrons");
  } catch (error) {
    //show the form again with error messages
    if (error.name === "SequelizeValidationError") {
      res.render("patrons/new_patron", {
        errors: error.errors,
        patron: req.body,
      });
    } else {
      next(error);
    }
  }
});

//show one patron's update form and loan history, or a 404
router.get("/:id", async (req, res, next) => {
  try {
    const patron = await Patron.findByPk(req.params.id, {
      include: [{ model: Loan, include: [Book] }],
    });
    if (patron) {
      res.render("patrons/update_patron", { patron });
    } else {
      const error = new Error("Patron not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

//save changes to a patron
router.put("/:id", async (req, res, next) => {
  try {
    const patron = await Patron.findByPk(req.params.id);

    if (patron) {
      await patron.update(req.body);
      res.redirect("/patrons");
    } else {
      const error = new Error("Patron not found");
      error.status = 404;
      throw error;
    }
  } catch (error) {
    //show the form again with error messages
    if (error.name === "SequelizeValidationError") {
      req.body.id = req.params.id;
      res.render("patrons/update_patron", {
        errors: error.errors,
        patron: req.body,
      });
    } else {
      next(error);
    }
  }
});

module.exports = router;
