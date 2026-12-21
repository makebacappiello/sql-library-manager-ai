"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Loan extends Model {
    static associate(models) {
      // A Loan belongs to a Book
      Loan.belongsTo(models.Book, { foreignKey: "book_id" });

      // A Loan belongs to a Patron
      Loan.belongsTo(models.Patron, { foreignKey: "patron_id" });
    }
  }

  Loan.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      book_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "book id"',
          },
          notEmpty: {
            msg: 'Please provide a value for "book id"',
          },
        },
      },
      patron_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "patron id"',
          },
          notEmpty: {
            msg: 'Please provide a value for "patron id"',
          },
        },
      },
      loaned_on: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "loaned on"',
          },
          notEmpty: {
            msg: 'Please provide a value for "loaned on"',
          },
        },
      },
      return_by: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "return by"',
          },
          notEmpty: {
            msg: 'Please provide a value for "return by"',
          },
        },
      },
      returned_on: {
        type: DataTypes.DATEONLY,
        allowNull: true, // Not required
      },
    },
    {
      sequelize,
      modelName: "Loan",
      tableName: "loans", // Matches the loans table in library.db
      timestamps: false, // Disable timestamps
    }
  );

  return Loan;
};
