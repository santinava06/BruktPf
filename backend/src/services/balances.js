export function toCents(value) {
  if (!['number', 'string'].includes(typeof value) || String(value).trim() === '') throw new Error('Monto inválido');
  const amount = Number(value), cents = Math.round(amount * 100);
  if (!Number.isFinite(amount) || amount < 0 || amount > 99999999.99 || Math.abs(amount * 100 - cents) > 0.000001) throw new Error('Monto inválido: usa hasta dos decimales');
  return cents;
}
export function equalSplits(amount, participants) {
  const cents = toCents(amount), ids = [...new Set(participants.map(Number))].sort((a, b) => a - b);
  if (!ids.length || ids.some(id => !Number.isSafeInteger(id) || id <= 0)) throw new Error('Participantes inválidos');
  return ids.map((user_id, i) => ({ user_id, cents: Math.floor(cents / ids.length) + (i < cents % ids.length ? 1 : 0) }));
}
export function calculateBalances(expenses, payments = [], users = []) {
  const balances = new Map(users.map(user => [Number(user.id), { user, cents: 0, spentCents: 0, expenseCount: 0 }]));
  const entry = id => {
    id = Number(id);
    if (!balances.has(id)) balances.set(id, { user: { id }, cents: 0, spentCents: 0, expenseCount: 0 });
    return balances.get(id);
  };
  for (const expense of expenses) {
    const amount = toCents(expense.monto);
    if (!Array.isArray(expense.splits) || !expense.splits.length || expense.splits.some(s => !Number.isSafeInteger(s.cents) || s.cents < 0) || expense.splits.reduce((sum, s) => sum + s.cents, 0) !== amount) throw new Error('El gasto no tiene un reparto válido; ejecuta las migraciones');
    const payer = entry(expense.payer_id);
    payer.cents += amount; payer.spentCents += amount; payer.expenseCount++;
    expense.splits.forEach(s => { entry(s.user_id).cents -= s.cents; });
  }
  const originalTotalDebt = [...balances.values()].reduce((sum, b) => sum + Math.max(0, -b.cents), 0) / 100;
  for (const payment of payments) {
    if (payment.status !== 'completed') continue;
    const cents = toCents(payment.amount);
    entry(payment.payer_id).cents += cents; entry(payment.receiver_id).cents -= cents;
  }
  const memberBalances = [...balances.values()].map(b => ({ user: b.user, userId: b.user.id, name: b.user.nombre || `Usuario ${b.user.id}`, email: b.user.email, balance: b.cents / 100, totalSpent: b.spentCents / 100, expenseCount: b.expenseCount, averagePerExpense: b.expenseCount ? b.spentCents / 100 / b.expenseCount : 0, isPositive: b.cents > 0 }));
  const positive = [...balances.values()].filter(b => b.cents > 0).map(b => ({ ...b })).sort((a, b) => b.cents - a.cents || a.user.id - b.user.id);
  const negative = [...balances.values()].filter(b => b.cents < 0).map(b => ({ ...b })).sort((a, b) => a.cents - b.cents || a.user.id - b.user.id);
  const pendingDebts = [];
  let p = 0, n = 0;
  while (p < positive.length && n < negative.length) {
    const creditor = positive[p], debtor = negative[n], cents = Math.min(creditor.cents, -debtor.cents);
    pendingDebts.push({ fromId: debtor.user.id, toId: creditor.user.id, from: debtor.user.nombre || `Usuario ${debtor.user.id}`, to: creditor.user.nombre || `Usuario ${creditor.user.id}`, fromEmail: debtor.user.email, toEmail: creditor.user.email, amount: cents / 100 });
    creditor.cents -= cents; debtor.cents += cents;
    if (!creditor.cents) p++;
    if (!debtor.cents) n++;
  }
  const totalDebts = pendingDebts.reduce((sum, d) => sum + Math.round(d.amount * 100), 0) / 100;
  return { memberBalances, pendingDebts, totalDebts, originalTotalDebt, remainingTotalDebt: totalDebts, debtReduction: originalTotalDebt - totalDebts, pendingTransactionsCount: pendingDebts.length };
}
