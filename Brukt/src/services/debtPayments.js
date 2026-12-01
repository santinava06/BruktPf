import { apiRequest } from './api.js';
const path=id=>`/debt-payments/groups/${id}/debt-payments`;
export const createDebtPayment=(id,data)=>apiRequest(path(id),{method:'POST',body:JSON.stringify(data)});
export const getGroupDebtPayments=id=>apiRequest(path(id));
export const deleteDebtPayment=(id,paymentId)=>apiRequest(`${path(id)}/${paymentId}`,{method:'DELETE'});
export const getDebtPaymentStats=id=>apiRequest(`${path(id)}/stats`);
