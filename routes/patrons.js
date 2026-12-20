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

module.exports = router;
