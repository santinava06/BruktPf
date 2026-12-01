import DebtPayment from '../models/DebtPayment.js';
import GroupMember from '../models/GroupMember.js';
import ExpenseGroup from '../models/ExpenseGroup.js';
import User from '../models/user.js';
import { sequelize } from '../config/database.js';
import { logActivity } from '../services/activityLogger.js';
import { groupAccounting } from '../services/groupAccounting.js';
import { toCents } from '../services/balances.js';
import { canManageMovement } from '../services/permissions.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
const include = ['payer', 'receiver'].map(as => ({ model: User, as, attributes: ['id', 'nombre'] }));
const serialize = p => ({ id: p.id, amount: Number(p.amount), description: p.description, payment_method: p.payment_method, payment_date: p.payment_date, status: p.status, notes: p.notes, payer: p.payer, receiver: p.receiver });
async function member(req, transaction) {
  const membership = await GroupMember.findOne({ where: { group_id: positiveId(req.params.groupId), user_id: req.user.userId }, transaction });
  if (!membership) fail(403, 'No tienes acceso a este grupo'); return membership;
}
export const createDebtPayment = asyncRoute(async (req, res) => {
  const groupId = positiveId(req.params.groupId), receiver = positiveId(req.body.receiver_id), cents = toCents(req.body.amount);
  if (!cents || receiver === req.user.userId) fail(400, 'Pago inválido');
  if (typeof req.body.description !== 'string' || !req.body.description.trim() || req.body.description.length > 2000) fail(400, 'Descripción requerida');
  const payment = await sequelize.transaction(async transaction => {
    const group = await ExpenseGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!group) fail(404, 'Grupo no encontrado');
    await member(req, transaction);
    if (!await GroupMember.findOne({ where: { group_id: groupId, user_id: receiver }, transaction })) fail(400, 'El receptor debe ser miembro del grupo');
    const analysis = await groupAccounting(groupId, transaction);
    const payerBalance = analysis.memberBalances.find(b => b.userId === req.user.userId)?.balance || 0;
    const receiverBalance = analysis.memberBalances.find(b => b.userId === receiver)?.balance || 0;
    if (payerBalance >= 0 || receiverBalance <= 0 || cents > Math.min(Math.round(-payerBalance * 100), Math.round(receiverBalance * 100))) fail(400, 'El pago supera la deuda o el receptor no tiene saldo a favor');
    const payment = await DebtPayment.create({ group_id: groupId, payer_id: req.user.userId, receiver_id: receiver, amount: cents/100, description: req.body.description.trim(), payment_method: req.body.payment_method || 'Efectivo', notes: req.body.notes || '', status: 'completed' }, { transaction });
    await logActivity({ userId: req.user.userId, groupId, actionType: 'CREATE_PAYMENT', entityType: 'PAYMENT', entityId: payment.id, transaction, details: { amount: payment.amount, receiverId: receiver, description: payment.description } });
    return payment;
  });
  await payment.reload({ include }); res.status(201).json({ payment: serialize(payment) });
});
export const getGroupDebtPayments = asyncRoute(async (req, res) => {
  await member(req); const payments = await DebtPayment.findAll({ where: { group_id: req.params.groupId }, include, order: [['payment_date','DESC']] });
  res.json(payments.map(serialize));
});
export const deleteDebtPayment = asyncRoute(async (req, res) => {
  const groupId = positiveId(req.params.groupId);
  const payment = await sequelize.transaction(async transaction => {
    await ExpenseGroup.findByPk(groupId, { transaction, lock: transaction.LOCK.UPDATE });
    const membership = await member(req, transaction);
    const payment = await DebtPayment.findOne({ where: { group_id: groupId, id: positiveId(req.params.paymentId) }, transaction });
    if (!payment) fail(404, 'Pago no encontrado');
    if (!canManageMovement(req.user.userId, membership, payment.payer_id)) fail(403, 'Solo el pagador o un administrador puede eliminar el pago');
    await payment.destroy({ transaction }); await logActivity({ userId: req.user.userId, groupId, actionType: 'DELETE_PAYMENT', entityType: 'PAYMENT', entityId: payment.id, transaction, details: { amount: payment.amount, description: payment.description } });
    return payment;
  });
  res.json({ message: 'Pago eliminado' });
});
export const getDebtPaymentStats = asyncRoute(async (req, res) => {
  await member(req);
  const payments = await DebtPayment.findAll({ where: { group_id: req.params.groupId, status: 'completed' }, include });
  const methods = new Map();
  payments.forEach(p => { const row = methods.get(p.payment_method) || { total: 0, count: 0 }; row.total += toCents(p.amount); row.count++; methods.set(p.payment_method,row); });
  res.json({ stats: { total: payments.reduce((sum,p) => sum+toCents(p.amount),0)/100, byMethod: [...methods].map(([method,row]) => ({ method, total: row.total/100, count: row.count })) } });
});
