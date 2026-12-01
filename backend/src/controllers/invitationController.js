import { sequelize } from '../config/database.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
import { logActivity } from '../services/activityLogger.js';
import GroupInvitation from '../models/GroupInvitation.js';
import ExpenseGroup from '../models/ExpenseGroup.js';
import GroupMember from '../models/GroupMember.js';
import User from '../models/user.js';

export { addMember as sendInvitation } from './groupController.js';

// Obtener invitaciones pendientes del usuario
export const getPendingInvitations = async (req, res) => {
  try {
    const userId = req.user.userId;

    const invitations = await GroupInvitation.findAll({
      where: {
        invited_user_id: userId,
        status: 'pending'
      },
      include: [
        {
          model: ExpenseGroup,
          as: 'group',
          attributes: ['id', 'nombre', 'descripcion', 'fecha_creacion']
        },
        {
          model: User,
          as: 'invitedByUser',
          attributes: ['id', 'nombre']
        }
      ],
      order: [['fecha_invitacion', 'DESC']]
    });

    res.json({
      invitations: invitations.map(invitation => ({
        id: invitation.id,
        group: invitation.group,
        invited_by: invitation.invitedByUser,
        fecha_invitacion: invitation.fecha_invitacion
      }))
    });

  } catch (error) {
    console.error('Error al obtener invitaciones:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Aceptar invitación
export const acceptInvitation = asyncRoute(async (req,res) => {
  const id=positiveId(req.params.id);
  const invitation=await sequelize.transaction(async transaction=>{
    const initial=await GroupInvitation.findOne({where:{id,invited_user_id:req.user.userId,status:'pending'},transaction});
    if(!initial) fail(404,'Invitación no encontrada o ya procesada');
    await ExpenseGroup.findByPk(initial.group_id,{transaction,lock:transaction.LOCK.UPDATE});
    const invitation=await GroupInvitation.findOne({where:{id,invited_user_id:req.user.userId,status:'pending'},transaction,lock:transaction.LOCK.UPDATE});
    if(!invitation) fail(409,'Invitación ya procesada');
    await GroupMember.findOrCreate({where:{group_id:invitation.group_id,user_id:req.user.userId},defaults:{role:'member'},transaction});
    await invitation.update({status:'accepted',fecha_respuesta:new Date()},{transaction});await logActivity({transaction,userId:req.user.userId,groupId:invitation.group_id,actionType:'JOIN_GROUP',entityType:'MEMBER',entityId:req.user.userId}); return invitation;
  });
  res.json({message:'Invitación aceptada'});
});

// Rechazar invitación
export const rejectInvitation = async (req, res) => {
  try {
    const userId = req.user.userId;
    const invitationId = req.params.id;

    // Buscar la invitación
    const invitation = await GroupInvitation.findOne({
      where: {
        id: invitationId,
        invited_user_id: userId,
        status: 'pending'
      }
    });

    if (!invitation) {
      return res.status(404).json({
        error: 'Invitación no encontrada o ya procesada'
      });
    }

    // Actualizar la invitación como rechazada
    await invitation.update({
      status: 'rejected',
      fecha_respuesta: new Date()
    });

    res.json({
      message: 'Invitación rechazada exitosamente'
    });

  } catch (error) {
    console.error('Error al rechazar invitación:', error);
    res.status(500).json({
      error: 'Error interno del servidor',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}; 