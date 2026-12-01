import { BASE_URL } from '../config/api.js';
const API_URL=`${BASE_URL}/auth`;
async function request(path,method,data,authenticated=false){
  const response=await fetch(`${API_URL}${path}`,{method,headers:{'Content-Type':'application/json',...(authenticated?{Authorization:`Bearer ${getToken()}`}:{})},...(data?{body:JSON.stringify(data)}:{})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'No se pudo completar la operación');
  return result;
}
export const login=(email,password)=>request('/login','POST',{email,password});
export const register=(nombre,apellido,email,password)=>request('/register','POST',{nombre,apellido,email,password});
export const changePassword=(currentPassword,newPassword)=>request('/change-password','PUT',{currentPassword,newPassword},true);
export const forgotPassword=email=>request('/forgot-password','POST',{email});
export const resetPassword=(token,newPassword)=>request('/reset-password','POST',{token,newPassword});
export const updateProfile=data=>request('/profile','PUT',data,true);
export const revokeSession=()=>request('/logout','POST',null,true);
export function saveAuth({token,user}){localStorage.setItem('token',token);localStorage.setItem('user',JSON.stringify(user));}
export const getToken=()=>localStorage.getItem('token');
export function getUser(){try{return JSON.parse(localStorage.getItem('user')||'null');}catch{localStorage.removeItem('user');return null;}}
export function logout(){localStorage.removeItem('token');localStorage.removeItem('user');}
export function isTokenValid(){try{const t=getToken();const payload=JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return payload.type==='access'&&payload.exp>Date.now()/1000;}catch{return false;}}
