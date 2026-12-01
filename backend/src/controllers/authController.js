import jwt from 'jsonwebtoken';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { Op } from 'sequelize';
import User from '../models/user.js';
import RevokedToken from '../models/RevokedToken.js';
import { tokenHash } from '../middlewares/auth.js';
import { asyncRoute, fail } from '../middlewares/http.js';
import { sendPasswordReset } from '../services/email.js';
import { sequelize } from '../config/database.js';
const publicUser = user => ({ id: user.id, nombre: user.nombre, apellido: user.apellido, username: user.username, email: user.email });
const normalizeEmail = email => typeof email === 'string' ? email.trim().toLowerCase() : '';
const passwordValid = password => typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password, 'utf8') <= 72;
function accessToken(user) {
  return jwt.sign({ userId: user.id, type: 'access', version: user.token_version }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '24h', issuer: 'brukt', audience: 'brukt-api', jwtid: randomUUID() });
}
export const register = asyncRoute(async (req, res) => {
  const { nombre, apellido, password } = req.body, email = normalizeEmail(req.body.email);
  if (typeof nombre !== 'string' || !nombre.trim() || typeof apellido !== 'string' || !apellido.trim() || !email || !passwordValid(password)) fail(400, 'Nombre, apellido, email y contraseña de 8 a 72 bytes son requeridos');
  if (await User.findOne({ where: { email: { [Op.iLike]: email } } })) fail(409, 'El email ya está registrado');
  const user = await User.create({ nombre: nombre.trim(), apellido: apellido.trim(), email, password });
  res.status(201).json({ message: 'Usuario registrado', token: accessToken(user), user: publicUser(user) });
});
export const login = asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body.email), { password } = req.body;
  if (!email || typeof password !== 'string' || Buffer.byteLength(password) > 72) fail(400, 'Email y contraseña válidos son requeridos');
  const user = await User.findOne({ where: { email: { [Op.iLike]: email } } });
  if (!user || !await user.comparePassword(password)) fail(401, 'Credenciales inválidas');
  res.json({ token: accessToken(user), user: publicUser(user) });
});
export const getProfile = asyncRoute(async (req, res) => res.json({ user: publicUser(await User.findByPk(req.user.userId)) }));
export const updateProfile = asyncRoute(async (req, res) => {
  const user = await User.findByPk(req.user.userId), data = {};
  for (const key of ['nombre', 'apellido']) {
    if (req.body[key] !== undefined) {
      if (typeof req.body[key] !== 'string' || !req.body[key].trim()) fail(400, 'Nombre y apellido son requeridos');
      data[key] = req.body[key].trim();
    }
  }
  if (req.body.username !== undefined) {
    if (typeof req.body.username !== 'string' || !/^[a-zA-Z0-9_]{3,20}$/.test(req.body.username)) fail(400, 'Nombre de usuario inválido');
    data.username = req.body.username;
  }
  if (req.body.email !== undefined) {
    data.email = normalizeEmail(req.body.email);
    if (await User.findOne({ where: { email: { [Op.iLike]: data.email }, id: { [Op.ne]: user.id } } })) fail(409, 'El email ya está registrado');
  }
  // Password changes must use the dedicated endpoint with the current password.
  if (req.body.password !== undefined) fail(400, 'Usa la opción Cambiar contraseña');
  await user.update(data);
  res.json({ message: 'Perfil actualizado', user: publicUser(user) });
});
export const logout = asyncRoute(async (req, res) => {
  await RevokedToken.findOrCreate({ where: { hash: tokenHash(req.authToken) }, defaults: { expires_at: new Date(req.tokenPayload.exp * 1000) } });
  res.json({ message: 'Sesión cerrada' });
});
export const changePassword = asyncRoute(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || !passwordValid(newPassword)) fail(400, 'La contraseña nueva debe tener al menos 8 caracteres y hasta 72 bytes');
  await sequelize.transaction(async transaction => {
    const user = await User.findByPk(req.user.userId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!await user.comparePassword(currentPassword)) fail(401, 'La contraseña actual es incorrecta');
    if (await user.comparePassword(newPassword)) fail(400, 'La contraseña nueva debe ser diferente');
    await user.update({ password: newPassword, token_version: user.token_version + 1, reset_token_hash: null, reset_token_expires: null }, { transaction });
  });
  res.json({ message: 'Contraseña actualizada. Inicia sesión nuevamente.' });
});
export const forgotPassword = asyncRoute(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  if (!email) fail(400, 'Email requerido');
  const canSend = Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
  const devLink = process.env.NODE_ENV === 'development' && process.env.DEV_RESET_LINK === 'true';
  if (!canSend && !devLink) fail(503, 'La recuperación por email aún no está configurada');
  const user = await User.findOne({ where: { email: { [Op.iLike]: email } } });
  let resetUrl;
  if (user) {
    const token = randomBytes(32).toString('hex');
    await user.update({ reset_token_hash: createHash('sha256').update(token).digest('hex'), reset_token_expires: new Date(Date.now() + 3600000) });
    resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
    if (canSend) await sendPasswordReset(user.email, resetUrl);
  }
  res.json({ message: 'Si la cuenta existe, recibirás un enlace de recuperación', ...(devLink && resetUrl ? { resetUrl } : {}) });
});
export const resetPassword = asyncRoute(async (req, res) => {
  const { token, newPassword } = req.body;
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) || !passwordValid(newPassword)) fail(400, 'Token o contraseña inválidos');
  await sequelize.transaction(async transaction => {
    const user = await User.findOne({ where: { reset_token_hash: createHash('sha256').update(token).digest('hex'), reset_token_expires: { [Op.gt]: new Date() } }, transaction, lock: transaction.LOCK.UPDATE });
    if (!user) fail(400, 'Enlace inválido, usado o expirado');
    await user.update({ password: newPassword, token_version: user.token_version + 1, reset_token_hash: null, reset_token_expires: null }, { transaction });
  });
  res.json({ message: 'Contraseña actualizada' });
});
