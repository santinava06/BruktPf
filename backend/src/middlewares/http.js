export const asyncRoute = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
export function fail(status, message) { const error = new Error(message); error.status = status; throw error; }
export function positiveId(value) { const id = Number(value); if (!Number.isSafeInteger(id) || id < 1) fail(400, 'ID inválido'); return id; }
