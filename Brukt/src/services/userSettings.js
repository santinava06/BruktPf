import { apiRequest } from './api.js';
export const getUserSettings=()=>apiRequest('/user-settings');
export const updateUserSettings=settings=>apiRequest('/user-settings',{method:'PUT',body:JSON.stringify(settings)});
