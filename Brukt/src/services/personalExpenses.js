import { apiRequest } from './api.js';

const send = (path, method, body) => apiRequest(path, { method, ...(body ? { body: JSON.stringify(body) } : {}) });

export const getPersonalExpenses = () => apiRequest('/personal-expenses');
export const createPersonalExpense = data => send('/personal-expenses', 'POST', data);
export const updatePersonalExpense = (id, data) => send(`/personal-expenses/${id}`, 'PUT', data);
export const deletePersonalExpense = id => send(`/personal-expenses/${id}`, 'DELETE');
