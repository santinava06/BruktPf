import GroupExpense from '../models/GroupExpense.js';
import DebtPayment from '../models/DebtPayment.js';
import ExpenseGroup from '../models/ExpenseGroup.js';
import { asyncRoute } from '../middlewares/http.js';
import ActivityLog from '../models/activityLog.js';
import User from '../models/user.js';
import GroupMember from '../models/GroupMember.js';

export const getGroupActivity = async (req, res) => {
    try {
        const { groupId } = req.params;
        if (!await GroupMember.findOne({ where: { group_id: groupId, user_id: req.user.userId } })) return res.status(403).json({ error: 'No tienes acceso a este grupo' });
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
        const offset = (page - 1) * limit;

        const activity = await ActivityLog.findAndCountAll({
            where: { group_id: groupId },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'nombre']
                }
            ],
            order: [['created_at', 'DESC']],
            limit,
            offset
        });

        res.json({
            data: activity.rows,
            meta: {
                total: activity.count,
                page,
                limit,
                totalPages: Math.ceil(activity.count / limit)
            }
        });
    } catch (error) {
        console.error('Error getting group activity:', error);
        res.status(500).json({ error: 'Error al obtener historial de actividad' });
    }
};

export const getRecentMovements = asyncRoute(async(req,res)=>{
 const members=await GroupMember.findAll({where:{user_id:req.user.userId}}),ids=members.map(m=>m.group_id);
 if(!ids.length)return res.json([]);
 const [expenses,payments]=await Promise.all([
  GroupExpense.findAll({where:{group_id:ids},include:[{model:ExpenseGroup,as:'group',attributes:['id','nombre']}],order:[['created_at','DESC']],limit:30}),
  DebtPayment.findAll({where:{group_id:ids},include:[{model:ExpenseGroup,as:'group',attributes:['id','nombre']}],order:[['payment_date','DESC']],limit:30})
 ]);
 res.json([...expenses.map(e=>({id:e.id,type:'expense',monto:Number(e.monto),descripcion:e.descripcion,fecha:e.fecha,created_at:e.createdAt,groupName:e.group.nombre,groupId:e.group_id})),...payments.map(p=>({id:p.id,type:'payment',amount:Number(p.amount),description:p.description,payment_date:p.payment_date,groupName:p.group.nombre,groupId:p.group_id}))].sort((a,b)=>new Date(b.created_at||b.fecha||b.payment_date)-new Date(a.created_at||a.fecha||a.payment_date)).slice(0,30));
});
