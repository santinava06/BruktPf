module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    if (tables.some(table => String(table).toLowerCase() === 'personal_expenses')) return;
    await queryInterface.createTable('personal_expenses', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      monto: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      categoria: { type: Sequelize.STRING(100), allowNull: false },
      descripcion: { type: Sequelize.TEXT, allowNull: false },
      fecha: { type: Sequelize.DATEONLY, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addIndex('personal_expenses', ['user_id', 'fecha']);
  },
  async down() {
    throw new Error('No se revierte una tabla de gastos personales automáticamente; restaura una copia de seguridad.');
  },
};
