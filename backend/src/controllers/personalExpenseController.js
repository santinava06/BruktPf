import PersonalExpense from '../models/PersonalExpense.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
import { toCents } from '../services/balances.js';

const serialize = expense => ({
  id: expense.id,
  monto: Number(expense.monto),
  categoria: expense.categoria,
  descripcion: expense.descripcion,
  fecha: expense.fecha,
  created_at: expense.createdAt || expense.created_at,
  updated_at: expense.updatedAt || expense.updated_at,
});

function validDate(value) {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && !Number.isNaN(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

function validatedValues(input, current = {}) {
  const values = {
    monto: input.monto ?? current.monto,
    categoria: input.categoria ?? current.categoria,
    descripcion: input.descripcion ?? current.descripcion,
    fecha: input.fecha ?? current.fecha,
  };
  const cents = toCents(values.monto);
  if (!cents) fail(400, 'El monto debe ser mayor a cero');
  if (typeof values.categoria !== 'string' || !values.categoria.trim() || values.categoria.trim().length > 100) fail(400, 'Categoría inválida');
  if (typeof values.descripcion !== 'string' || !values.descripcion.trim() || values.descripcion.trim().length > 2000) fail(400, 'Descripción inválida');
  if (!validDate(values.fecha)) fail(400, 'Fecha inválida');
  return { monto: cents / 100, categoria: values.categoria.trim(), descripcion: values.descripcion.trim(), fecha: values.fecha };
}

export const listPersonalExpenses = asyncRoute(async (req, res) => {
  const expenses = await PersonalExpense.findAll({
    where: { user_id: req.user.userId },
    order: [['fecha', 'DESC'], ['created_at', 'DESC']],
  });
  res.json({ expenses: expenses.map(serialize) });
});

export const createPersonalExpense = asyncRoute(async (req, res) => {
  const expense = await PersonalExpense.create({ user_id: req.user.userId, ...validatedValues(req.body) });
  res.status(201).json({ expense: serialize(expense) });
});

export const updatePersonalExpense = asyncRoute(async (req, res) => {
  const expense = await PersonalExpense.findOne({ where: { id: positiveId(req.params.id), user_id: req.user.userId } });
  if (!expense) fail(404, 'Gasto personal no encontrado');
  await expense.update(validatedValues(req.body, expense));
  res.json({ expense: serialize(expense) });
});

export const deletePersonalExpense = asyncRoute(async (req, res) => {
  const expense = await PersonalExpense.findOne({ where: { id: positiveId(req.params.id), user_id: req.user.userId } });
  if (!expense) fail(404, 'Gasto personal no encontrado');
  await expense.destroy();
  res.json({ message: 'Gasto personal eliminado' });
});
