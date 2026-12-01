import { apiRequest } from './api.js';
export const getGroupActivity=(id,page=1,limit=20)=>apiRequest(`/activity/${id}?page=${page}&limit=${limit}`);
