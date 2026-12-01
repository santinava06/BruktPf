import { sequelize } from '../config/database.js';
import ExpenseGroup from '../models/ExpenseGroup.js';
import GroupMember from '../models/GroupMember.js';
import GroupInvitation from '../models/GroupInvitation.js';
import GroupExpense from '../models/GroupExpense.js';
import DebtPayment from '../models/DebtPayment.js';
import ActivityLog from '../models/activityLog.js';
import User from '../models/user.js';
import UserSettings from '../models/UserSettings.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
import { isAdministrator } from '../services/permissions.js';
import { groupAccounting } from '../services/groupAccounting.js';
import { logActivity } from '../services/activityLogger.js';
const include = [{ model: GroupMember, as: 'members', include: [{ model: User, as: 'user', attributes: ['id','nombre','apellido','email'], include: [{ model: UserSettings, as: 'settings', attributes: ['privacy_show_email'] }] }] }];
const serialize = group => ({ id:group.id,nombre:group.nombre,descripcion:group.descripcion,creator_id:group.creator_id,fecha_creacion:group.fecha_creacion,members:group.members.map(m => ({ id:m.id,role:m.role,fecha_union:m.fecha_union,user:{ id:m.user.id,nombre:m.user.nombre,apellido:m.user.apellido,...(m.user.settings?.privacy_show_email ? { email:m.user.email } : {}) } })) });
async function access(req, transaction) {
  const id = positiveId(req.params.id);
  const group = await ExpenseGroup.findByPk(id, { transaction, ...(transaction ? { lock:transaction.LOCK.UPDATE } : {}) });
  if (!group) fail(404,'Grupo no encontrado');
  const member = await GroupMember.findOne({ where:{ group_id:id,user_id:req.user.userId },transaction });
  if (!member) fail(403,'No tienes acceso a este grupo');
  return { group,member };
}
function validate(nombre,descripcion) {
  if (typeof nombre !== 'string' || nombre.trim().length < 3 || nombre.trim().length > 50) fail(400,'El nombre debe tener entre 3 y 50 caracteres');
  if (typeof descripcion !== 'string' || descripcion.length > 200) fail(400,'La descripción admite hasta 200 caracteres');
}
export const getGroups = asyncRoute(async(req,res) => {
  const memberships = await GroupMember.findAll({ where:{user_id:req.user.userId} });
  const groups = await ExpenseGroup.findAll({ where:{id:memberships.map(m=>m.group_id)},include,order:[['fecha_creacion','DESC']] });
  res.json({groups:groups.map(serialize)});
});
export const createGroup = asyncRoute(async(req,res) => {
  const {nombre,descripcion=''}=req.body; validate(nombre,descripcion);
  const group=await sequelize.transaction(async transaction=>{
    const group=await ExpenseGroup.create({nombre:nombre.trim(),descripcion:descripcion.trim(),creator_id:req.user.userId},{transaction});
    await GroupMember.create({group_id:group.id,user_id:req.user.userId,role:'admin'},{transaction});
    await logActivity({transaction,userId:req.user.userId,groupId:group.id,actionType:'CREATE_GROUP',entityType:'GROUP',entityId:group.id,details:{description:group.nombre}}); return group;
  });

  await group.reload({include}); res.status(201).json({group:serialize(group)});
});
export const getGroup=asyncRoute(async(req,res)=>{ const {group}=await access(req); await group.reload({include}); res.json({group:serialize(group)}); });
export const updateGroup=asyncRoute(async(req,res)=>{
  const group=await sequelize.transaction(async transaction=>{
    const {group,member}=await access(req,transaction);
    if (!isAdministrator(req.user.userId,group,member)) fail(403,'Solo un administrador puede editar el grupo');
    const nombre=req.body.nombre??req.body.name??group.nombre, descripcion=req.body.descripcion??req.body.description??group.descripcion??'';
    validate(nombre,descripcion); await group.update({nombre:nombre.trim(),descripcion:descripcion.trim()},{transaction}); await logActivity({transaction,userId:req.user.userId,groupId:group.id,actionType:'UPDATE_GROUP',entityType:'GROUP',entityId:group.id,details:{description:group.nombre}}); return group;
  });

  await group.reload({include}); res.json({group:serialize(group)});
});
export const deleteGroup=asyncRoute(async(req,res)=>{
  await sequelize.transaction(async transaction=>{
    const {group}=await access(req,transaction);
    if (group.creator_id!==req.user.userId) fail(403,'Solo el creador puede eliminar el grupo');
    for (const Model of [ActivityLog,GroupInvitation,DebtPayment,GroupExpense,GroupMember]) await Model.destroy({where:{group_id:group.id},transaction});
    await group.destroy({transaction});
  }); res.json({message:'Grupo eliminado'});
});
export const addMember=asyncRoute(async(req,res)=>{
  const invitation=await sequelize.transaction(async transaction=>{
    const {group,member}=await access(req,transaction);
    if (!isAdministrator(req.user.userId,group,member)) fail(403,'Solo un administrador puede invitar miembros');
    if (typeof req.body.email!=='string') fail(400,'Email requerido');
    const user=await User.findOne({where:sequelize.where(sequelize.fn('lower',sequelize.col('email')),req.body.email.trim().toLowerCase()),transaction});
    if (!user) fail(404,'Usuario no encontrado');
    if (await GroupMember.findOne({where:{group_id:group.id,user_id:user.id},transaction})) fail(400,'El usuario ya es miembro');
    if (await GroupInvitation.findOne({where:{group_id:group.id,invited_user_id:user.id,status:'pending'},transaction})) fail(409,'Ya existe una invitación pendiente');
    return GroupInvitation.create({group_id:group.id,invited_user_id:user.id,invited_by_user_id:req.user.userId,status:'pending'},{transaction});
  }); res.status(201).json({message:'Invitación enviada',invitation});
});
export const removeMember=asyncRoute(async(req,res)=>{
  const groupId=positiveId(req.params.id), userId=positiveId(req.params.memberId);
  await sequelize.transaction(async transaction=>{
    const {group,member}=await access(req,transaction);
    if (!isAdministrator(req.user.userId,group,member)) fail(403,'No tienes permisos para quitar miembros');
    if (userId===group.creator_id || userId===req.user.userId) fail(400,'No puedes quitar al creador ni a ti mismo');
    const target=await GroupMember.findOne({where:{group_id:groupId,user_id:userId},transaction});
    if (!target) fail(404,'Miembro no encontrado');
    const analysis=await groupAccounting(groupId,transaction);
    if (analysis.memberBalances.some(b=>b.userId===userId && b.balance!==0)) fail(409,'El miembro debe saldar su cuenta antes de salir');
    await target.destroy({transaction});
    await logActivity({transaction,userId:req.user.userId,groupId,actionType:'LEAVE_GROUP',entityType:'MEMBER',entityId:userId});
  });
   res.json({message:'Miembro eliminado'});
});
export const updateMemberRole=asyncRoute(async(req,res)=>{
  const groupId=positiveId(req.params.id),userId=positiveId(req.params.memberId),{role}=req.body;
  if (!['admin','moderator','member'].includes(role)) fail(400,'Rol inválido');
  await sequelize.transaction(async transaction=>{
    const {group,member}=await access(req,transaction);
    if (!isAdministrator(req.user.userId,group,member)) fail(403,'No tienes permisos para cambiar roles');
    if (userId===group.creator_id && role!=='admin') fail(400,'El creador debe conservar el rol administrador');
    const target=await GroupMember.findOne({where:{group_id:groupId,user_id:userId},transaction});
    if (!target) fail(404,'Miembro no encontrado');
    if(target.role==='admin' && role!=='admin' && await GroupMember.count({where:{group_id:groupId,role:'admin'},transaction})<=1) fail(400,'Debe quedar un administrador');
    await target.update({role},{transaction});
    await logActivity({transaction,userId:req.user.userId,groupId,actionType:'UPDATE_ROLE',entityType:'MEMBER',entityId:userId,details:{role}});
  });
  res.json({message:'Rol actualizado'});
});
