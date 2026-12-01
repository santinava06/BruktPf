import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../src/app.js';
import { sequelize } from '../src/config/database.js';
import User from '../src/models/user.js';
import GroupExpense from '../src/models/GroupExpense.js';
import PersonalExpense from '../src/models/PersonalExpense.js';
import { createHash } from 'node:crypto';
const password='ValidPassword123!';
let ana,bruno,carla,outsider,groupId,expenseId;
const as=(token)=>({Authorization:`Bearer ${token}`});
async function register(nombre){const res=await request(app).post('/api/auth/register').send({nombre,apellido:'Test',email:`${nombre.toLowerCase()}@example.test`,password}).expect(201);return res.body;}
describe('Real PostgreSQL API flows',()=>{
 before(async()=>{
  const target=new URL(process.env.DATABASE_URL);assert.equal(target.pathname,'/brukt_test');assert.ok(['127.0.0.1','localhost'].includes(target.hostname));
  await sequelize.truncate({cascade:true});
  ana=await register('Ana');bruno=await register('Bruno');carla=await register('Carla');outsider=await register('Outsider');
 });
 after(()=>sequelize.close());
 it('removes public development routes and requires access tokens',async()=>{
  await request(app).get('/api/dev-token').expect(404);await request(app).get('/api/users').expect(404);await request(app).get('/api/groups').expect(401);
  const reset=jwt.sign({userId:ana.user.id,type:'password_reset'},process.env.JWT_SECRET,{issuer:'brukt',audience:'brukt-api'});
  await request(app).get('/api/groups').set(as(reset)).expect(401);
 });
 it('creates group and atomically accepts invitations',async()=>{
  const res=await request(app).post('/api/groups').set(as(ana.token)).send({nombre:'Viaje de prueba',descripcion:''}).expect(201);groupId=res.body.group.id;
  const invite=await request(app).post(`/api/groups/${groupId}/members`).set(as(ana.token)).send({email:bruno.user.email}).expect(201);
  await request(app).post(`/api/invitations/${invite.body.invitation.id}/accept`).set(as(bruno.token)).expect(200);
  await request(app).post(`/api/invitations/${invite.body.invitation.id}/accept`).set(as(bruno.token)).expect(404);
 });
 it('persists group edits and roles with correct route parameters',async()=>{
  const res=await request(app).put(`/api/groups/${groupId}`).set(as(ana.token)).send({name:'Viaje editado',description:'Guardado'}).expect(200);assert.equal(res.body.group.nombre,'Viaje editado');
  await request(app).put(`/api/groups/${groupId}/members/${bruno.user.id}/role`).set(as(ana.token)).send({role:'moderator'}).expect(200);
  await request(app).put(`/api/groups/${groupId}/members/${ana.user.id}/role`).set(as(ana.token)).send({role:'member'}).expect(400);
 });
 it('persists expense snapshot and restricts editing/deletion',async()=>{
  const res=await request(app).post(`/api/group-expenses?groupId=${groupId}`).set(as(ana.token)).send({monto:'10.01',categoria:'Comida',descripcion:'Cena',fecha:'2026-10-04'}).expect(201);expenseId=res.body.id;assert.equal(res.body.splits.length,2);
  await request(app).put(`/api/group-expenses/${expenseId}?groupId=${groupId}`).set(as(bruno.token)).send({descripcion:'No autorizado'}).expect(403);
  await request(app).delete(`/api/group-expenses/${expenseId}?groupId=${groupId}`).set(as(bruno.token)).expect(403);
  const edited=await request(app).put(`/api/group-expenses/${expenseId}?groupId=${groupId}`).set(as(ana.token)).send({descripcion:'Cena editada'}).expect(200);assert.equal(edited.body.expense.descripcion,'Cena editada');
  await request(app).get(`/api/groups/${groupId}/balances`).set(as(outsider.token)).expect(403);
 });
 it('keeps expense debts unchanged after adding a member',async()=>{
  const invite=await request(app).post(`/api/groups/${groupId}/members`).set(as(ana.token)).send({email:carla.user.email}).expect(201);
  await request(app).post(`/api/invitations/${invite.body.invitation.id}/accept`).set(as(carla.token)).expect(200);
  const balances=await request(app).get(`/api/groups/${groupId}/balances`).set(as(ana.token)).expect(200);assert.equal(balances.body.memberBalances.find(b=>b.userId===carla.user.id).balance,0);assert.equal(balances.body.totalDebts,5);
 });
 it('rejects excess/invalid payments and serializes concurrent settlements',async()=>{
  const url=`/api/debt-payments/groups/${groupId}/debt-payments`,payment={receiver_id:ana.user.id,amount:6,description:'Pago'};
  await request(app).post(url).set(as(bruno.token)).send(payment).expect(400);
  await request(app).post(url).set(as(bruno.token)).send({...payment,amount:'abc'}).expect(400);
  const results=await Promise.all([1,2].map(()=>request(app).post(url).set(as(bruno.token)).send({...payment,amount:5})));
  assert.deepEqual(results.map(r=>r.status).sort(),[201,400]);
  const balance=await request(app).get(`/api/groups/${groupId}/balances`).set(as(ana.token)).expect(200);assert.equal(balance.body.totalDebts,0);
  const paymentId=results.find(r=>r.status===201).body.payment.id;
  await request(app).delete(`${url}/${paymentId}`).set(as(carla.token)).expect(403);
  await request(app).delete(`${url}/${paymentId}`).set(as(bruno.token)).expect(200);
 });
 it('guards member removal with debt, activity, and categories',async()=>{
  await request(app).delete(`/api/groups/${groupId}/members/${bruno.user.id}`).set(as(ana.token)).expect(409);
  await request(app).get(`/api/activity/${groupId}`).set(as(outsider.token)).expect(403);
  const logs=await request(app).get(`/api/activity/${groupId}`).set(as(ana.token)).expect(200);assert.ok(logs.body.data.some(a=>a.action_type==='DELETE_PAYMENT'));
  const recent=await request(app).get('/api/activity/global/recent').set(as(ana.token)).expect(200);assert.ok(recent.body.some(e=>e.groupId===groupId&&e.type==='expense'));
  const privateRecent=await request(app).get('/api/activity/global/recent').set(as(outsider.token)).expect(200);assert.deepEqual(privateRecent.body,[]);
  const category=await request(app).post('/api/categories').set(as(bruno.token)).send({name:'Personal',icon:'Home',color:'#123456'}).expect(201);
  await request(app).put(`/api/categories/${category.body.id}`).set(as(ana.token)).send({name:'Other'}).expect(404);
  await request(app).delete(`/api/categories/${category.body.id}`).set(as(bruno.token)).expect(200);
 });
 it('persists preferences and honors email visibility',async()=>{
  await request(app).put('/api/user-settings').set(as(bruno.token)).send({privacy_show_email:true,currency:'ARS',date_format:'YYYY-MM-DD',notifications_enabled:false}).expect(200);
  const settings=await request(app).get('/api/user-settings').set(as(bruno.token)).expect(200);assert.equal(settings.body.settings.notifications_enabled,false);
  const group=await request(app).get(`/api/groups/${groupId}`).set(as(ana.token)).expect(200);
  assert.equal(group.body.group.members.find(m=>m.user.id===bruno.user.id).user.email,bruno.user.email);
  assert.equal(group.body.group.members.find(m=>m.user.id===carla.user.id).user.email,undefined);
 });
 it('keeps personal expenses private and validates their fields',async()=>{
  const created=await request(app).post('/api/personal-expenses').set(as(ana.token)).send({monto:'25.50',categoria:'Comida',descripcion:'Almuerzo personal',fecha:'2026-10-04'}).expect(201);
  const expenseId=created.body.expense.id;
  assert.equal(created.body.expense.monto,25.5);
  await request(app).post('/api/personal-expenses').set(as(ana.token)).send({monto:'0.001',categoria:'Comida',descripcion:'Inválido',fecha:'2026-10-04'}).expect(400);
  await request(app).put(`/api/personal-expenses/${expenseId}`).set(as(bruno.token)).send({descripcion:'Ajeno'}).expect(404);
  await request(app).delete(`/api/personal-expenses/${expenseId}`).set(as(bruno.token)).expect(404);
  const updated=await request(app).put(`/api/personal-expenses/${expenseId}`).set(as(ana.token)).send({descripcion:'Almuerzo actualizado'}).expect(200);
  assert.equal(updated.body.expense.descripcion,'Almuerzo actualizado');
  const list=await request(app).get('/api/personal-expenses').set(as(ana.token)).expect(200);
  assert.equal(list.body.expenses.length,1);
  await request(app).delete(`/api/personal-expenses/${expenseId}`).set(as(ana.token)).expect(200);
  assert.equal(await PersonalExpense.count({where:{user_id:ana.user.id}}),0);
 });
 it('revokes only logged-out session, then all sessions on password change',async()=>{
  const session=await request(app).post('/api/auth/login').send({email:carla.user.email,password}).expect(200);
  await request(app).post('/api/auth/logout').set(as(session.body.token)).expect(200);
  await request(app).get('/api/groups').set(as(session.body.token)).expect(401);
  await request(app).get('/api/groups').set(as(carla.token)).expect(200);
  await request(app).put('/api/auth/change-password').set(as(carla.token)).send({currentPassword:password,newPassword:'NewPassword123!'}).expect(200);
  await request(app).get('/api/groups').set(as(carla.token)).expect(401);
 });
 it('uses single-use recovery links and refuses fake SMTP success',async()=>{
  delete process.env.SMTP_HOST;delete process.env.SMTP_FROM;
  await request(app).post('/api/auth/forgot-password').send({email:ana.user.email}).expect(503);
  const token='a'.repeat(64);await User.update({reset_token_hash:createHash('sha256').update(token).digest('hex'),reset_token_expires:new Date(Date.now()+60000)},{where:{id:outsider.user.id}});
  await request(app).post('/api/auth/reset-password').send({token,newPassword:'ResetPassword123!'}).expect(200);
  await request(app).post('/api/auth/reset-password').send({token,newPassword:'ResetPassword123!'}).expect(400);
  await request(app).get('/api/groups').set(as(outsider.token)).expect(401);
 });
 it('validates amount edits and deletes complete group atomically',async()=>{
  await request(app).put(`/api/group-expenses/${expenseId}?groupId=${groupId}`).set(as(ana.token)).send({monto:0.001}).expect(400);
  await request(app).delete(`/api/groups/${groupId}`).set(as(bruno.token)).expect(403);
  await request(app).delete(`/api/groups/${groupId}`).set(as(ana.token)).expect(200);
  assert.equal(await GroupExpense.count({where:{group_id:groupId}}),0);
 });
});
