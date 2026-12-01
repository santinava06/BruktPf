import { apiRequest } from './api.js';
export const getCategories=()=>apiRequest('/categories');
export const createCategory=data=>apiRequest('/categories',{method:'POST',body:JSON.stringify(data)});
export const updateCategory=(id,data)=>apiRequest(`/categories/${id}`,{method:'PUT',body:JSON.stringify(data)});
export const deleteCategory=id=>apiRequest(`/categories/${id}`,{method:'DELETE'});
