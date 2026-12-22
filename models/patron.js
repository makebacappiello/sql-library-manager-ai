"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Patron extends Model {
    //a patron can have many loans
    static associate(models) {
      Patron.hasMany(models.Loan, { foreignKey: "patron_id" });
    }
  }

  //patron fields, with name, email and library id required
  Patron.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "first name"',
          },
          notEmpty: {
            msg: 'Please provide a value for "first name"',
          },
        },
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "last name"',
          },
          notEmpty: {
            msg: 'Please provide a value for "last name"',
          },
        },
      },
      address: {
        type: DataTypes.STRING,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: {
            msg: 'Please provide a value for "email"',
          },
          notEmpty: {
            msg: 'Please provide a value for "email"',
          },
          isEmail: {
            msg: "Please provide a valid email address",
          },
        },
      },
      library_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: {
          msg: 'The "library id" must be unique',
        },
        validate: {
          notNull: {
            msg: 'Please provide a value for "library id"',
          },
          notEmpty: {
            msg: 'Please provide a value for "library id"',
          },
        },
      },
      zip_code: {
        type: DataTypes.INTEGER,
      },
    },
    {
      sequelize,
      modelName: "Patron",
      tableName: "patrons",
      timestamps: false,
    }
  );

  return Patron;
};
