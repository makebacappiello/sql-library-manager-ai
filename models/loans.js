"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Loan extends Model {
    //each loan has one book and one patron
    static associate(models) {
      Loan.belongsTo(models.Book, { foreignKey: "book_id" });
      Loan.belongsTo(models.Patron, { foreignKey: "patron_id" });
    }
  }

  //loan fields, with book, patron and dates required (returned_on stays empty until the book is back)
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
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Loan",
      tableName: "loans",
      timestamps: false,
    }
  );

  return Loan;
};
