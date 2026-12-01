import { Op } from 'sequelize';
import GroupExpense from '../models/GroupExpense.js';
import ExpenseGroup from '../models/ExpenseGroup.js';
import GroupMember from '../models/GroupMember.js';
import User from '../models/user.js';
import { sequelize } from '../config/database.js';
import { logActivity } from '../services/activityLogger.js';
import { equalSplits, toCents } from '../services/balances.js';
import { canManageMovement } from '../services/permissions.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
const include = [{ model: User, as: 'payer', attributes: ['id', 'nombre'] }];
const serialize = e => ({ id: e.id, monto: Number(e.monto), categoria: e.categoria, descripcion: e.descripcion, fecha: e.fecha, paid_by: e.payer_id, paid_by_name: e.payer?.nombre, splits: e.splits, created_at: e.createdAt || e.created_at, updated_at: e.updatedAt || e.updated_at });
async function membership(req, transaction) {
  const groupId = positiveId(req.params.groupId);
  const member = await GroupMember.findOne({ where: { group_id: groupId, user_id: req.user.userId }, transaction });
  if (!member) fail(403, 'No tienes acceso a este grupo');
  return member;
}
function validate(data) {
  if (!toCents(data.monto)) fail(400, 'El monto debe ser mayor a cero');
  if (typeof data.categoria !== 'string' || !data.categoria.trim() || data.categoria.length > 100) fail(400, 'Categoría inválida');
  if (typeof data.descripcion !== 'string' || !data.descripcion.trim() || data.descripcion.length > 2000) fail(400, 'Descripción inválida');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.fecha || '') || Number.isNaN(Date.parse(data.fecha)) || new Date(data.fecha).toISOString().slice(0,10) !== data.fecha) fail(400, 'Fecha inválida');
  if (data.split_type && data.split_type !== 'equal') fail(400, 'Solo se admite reparto igualitario');
}
export const getGroupExpenses = asyncRoute(async (req, res) => {
  await membership(req);
  const expenses = await GroupExpense.findAll({ where: { group_id: req.params.groupId }, include, order: [['fecha', 'DESC'], ['created_at', 'DESC']] });
  res.json(expenses.map(serialize));
});
export const createGroupExpense = asyncRoute(async (req, res) => {
  validate(req.body);
  const expense = await sequelize.transaction(async transaction => {
    const groupId = positiveId(req.params.groupId);
    const group = await ExpenseGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!group) fail(404, 'Grupo no encontrado');
    await membership(req, transaction);
    const members = await GroupMember.findAll({ where: { group_id: groupId }, transaction });
    const splits = equalSplits(req.body.monto, members.map(m => m.user_id));
    const expense = await GroupExpense.create({ group_id: groupId, payer_id: req.user.userId, monto: toCents(req.body.monto) / 100, categoria: req.body.categoria.trim(), descripcion: req.body.descripcion.trim(), fecha: req.body.fecha, splits }, { transaction });
    await logActivity({ userId: req.user.userId, groupId: expense.group_id, actionType: 'CREATE_EXPENSE', entityType: 'EXPENSE', entityId: expense.id, transaction, details: { amount: expense.monto, description: expense.descripcion } });
    return expense;
  });
  await expense.reload({ include });
  res.status(201).json(serialize(expense));
});
export const getGroupExpense = asyncRoute(async (req, res) => {
  await membership(req);
  const expense = await GroupExpense.findOne({ where: { id: positiveId(req.params.expenseId), group_id: req.params.groupId }, include });
  if (!expense) fail(404, 'Gasto no encontrado');
  res.json({ expense: serialize(expense) });
});
export const updateGroupExpense = asyncRoute(async (req, res) => {
  const expense = await sequelize.transaction(async transaction => {
    const groupId = positiveId(req.params.groupId);
    await ExpenseGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.UPDATE });
    const member = await membership(req, transaction);
    const expense = await GroupExpense.findOne({ where: { id: positiveId(req.params.expenseId), group_id: groupId }, transaction });
    if (!expense) fail(404, 'Gasto no encontrado');
    if (!canManageMovement(req.user.userId, member, expense.payer_id)) fail(403, 'Solo el pagador o un administrador puede editar el gasto');
    const data = { monto: expense.monto, categoria: expense.categoria, descripcion: expense.descripcion, fecha: expense.fecha };
    for (const key of Object.keys(data)) if (req.body[key] !== undefined) data[key] = req.body[key];
    validate({ ...data, split_type: req.body.split_type });
    data.splits = equalSplits(data.monto, expense.splits.map(s => s.user_id));
    await expense.update(data, { transaction });
    await logActivity({ userId: req.user.userId, groupId: expense.group_id, actionType: 'UPDATE_EXPENSE', entityType: 'EXPENSE', entityId: expense.id, transaction, details: { amount: expense.monto, description: expense.descripcion } });
    return expense;
  });
  await expense.reload({ include }); res.json({ expense: serialize(expense) });
});
export const deleteGroupExpense = asyncRoute(async (req, res) => {
  const expense = await sequelize.transaction(async transaction => {
    const groupId = positiveId(req.params.groupId);
    await ExpenseGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.UPDATE });
    const member = await membership(req, transaction);
    const expense = await GroupExpense.findOne({ where: { id: positiveId(req.params.expenseId), group_id: groupId }, transaction });
    if (!expense) fail(404, 'Gasto no encontrado');
    if (!canManageMovement(req.user.userId, member, expense.payer_id)) fail(403, 'Solo el pagador o un administrador puede eliminar el gasto');
    await expense.destroy({ transaction }); await logActivity({ userId: req.user.userId, groupId: expense.group_id, actionType: 'DELETE_EXPENSE', entityType: 'EXPENSE', entityId: expense.id, transaction, details: { amount: expense.monto, description: expense.descripcion } });
    return expense;
  });
  res.json({ message: 'Gasto eliminado' });
});
export const getGroupExpenseStats = asyncRoute(async (req, res) => {
  await membership(req);
  const where = { group_id: req.params.groupId };
  if (req.query.startDate && req.query.endDate) where.fecha = { [Op.between]: [req.query.startDate, req.query.endDate] };
  const expenses = await GroupExpense.findAll({ where });
  const byCategory = new Map(), byPayer = new Map();
  expenses.forEach(e => {
    for (const [map, key] of [[byCategory, e.categoria], [byPayer, e.payer_id]]) {
      const row = map.get(key) || { total: 0, count: 0 }; row.total += toCents(e.monto); row.count++; map.set(key, row);
    }
  });
  res.json({ stats: { total: expenses.reduce((sum,e) => sum + toCents(e.monto),0)/100, byCategory: [...byCategory].map(([categoria,row]) => ({ categoria, total: row.total/100, count: row.count })), byPayer: [...byPayer].map(([user_id,row]) => ({ user_id, total: row.total/100, count: row.count })) } });
});
