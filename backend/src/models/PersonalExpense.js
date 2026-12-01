import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const PersonalExpense = sequelize.define('PersonalExpense', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  monto: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  categoria: { type: DataTypes.STRING(100), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: false },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
}, {
  tableName: 'personal_expenses',
  underscored: true,
});

export default PersonalExpense;
