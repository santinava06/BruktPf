import GroupExpense from '../models/GroupExpense.js';
import DebtPayment from '../models/DebtPayment.js';
import User from '../models/user.js';
import GroupMember from '../models/GroupMember.js';
import { calculateBalances } from './balances.js';
export async function groupAccounting(groupId, transaction) {
  const options = { where: { group_id: groupId }, transaction };
  const expenses = await GroupExpense.findAll(options), payments = await DebtPayment.findAll(options), members = await GroupMember.findAll(options);
  const ids = new Set(members.map(m => m.user_id));
  expenses.forEach(e => { ids.add(e.payer_id); (e.splits || []).forEach(s => ids.add(s.user_id)); });
  payments.forEach(p => { ids.add(p.payer_id); ids.add(p.receiver_id); });
  const users = ids.size ? await User.findAll({ where: { id: [...ids] }, attributes: ['id', 'nombre', 'apellido'], transaction }) : [];
  return calculateBalances(expenses, payments, users.map(u => u.toJSON()));
}
