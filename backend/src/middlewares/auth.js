import jwt from 'jsonwebtoken';
import User from '../models/user.js';
import { createHash } from 'node:crypto';
import RevokedToken from '../models/RevokedToken.js';
export const tokenHash = token => createHash('sha256').update(token).digest('hex');
export const auth = async (req, res, next) => {
  try {
    const header = req.get('Authorization');
    if (!header?.startsWith('Bearer ')) return res.status(401).json({ error: 'Token de acceso requerido' });
    const token = header.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'brukt', audience: 'brukt-api' });
    if (decoded.type !== 'access' || !decoded.jti || !Number.isSafeInteger(decoded.userId)) throw new Error('Invalid token');
    const user = await User.findByPk(decoded.userId);
    if (!user || decoded.version !== user.token_version || await RevokedToken.findByPk(tokenHash(token))) throw new Error('Revoked token');
    req.user = { userId: user.id, email: user.email }; req.authToken = token; req.tokenPayload = decoded;
    next();
  } catch (error) {
    if (error.name?.startsWith('Sequelize')) return next(error);
    res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
};
