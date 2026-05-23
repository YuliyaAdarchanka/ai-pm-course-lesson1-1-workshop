import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

const Application = sequelize.define('Application', {
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true }
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true }
  },
  classesCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 3 }
  },
  selectedClasses: {
    type: DataTypes.TEXT,
    allowNull: false,
    get() {
      const raw = this.getDataValue('selectedClasses');
      return raw ? JSON.parse(raw) : [];
    },
    set(value) {
      this.setDataValue('selectedClasses', JSON.stringify(value));
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isEmail: true }
  },
  totalPrice: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
});

export default Application;
