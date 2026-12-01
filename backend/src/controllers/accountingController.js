import GroupMember from '../models/GroupMember.js';
import { groupAccounting } from '../services/groupAccounting.js';
import { asyncRoute, fail, positiveId } from '../middlewares/http.js';
export const getGroupBalances = asyncRoute(async (req,res) => {
  const id = positiveId(req.params.id);
  if (!await GroupMember.findOne({ where: { group_id: id, user_id: req.user.userId } })) fail(403, 'No tienes acceso a este grupo');
  res.json(await groupAccounting(id));
});
export const getGlobalBalances = asyncRoute(async (req,res) => {
  const memberships = await GroupMember.findAll({ where: { user_id: req.user.userId } });
  const groups = await Promise.all(memberships.map(async m => ({ groupId: m.group_id, analysis: await groupAccounting(m.group_id) })));
  const net = new Map();
  for (const { analysis } of groups) for (const d of analysis.pendingDebts) {
    if (d.fromId !== req.user.userId && d.toId !== req.user.userId) continue;
    const owed = d.toId === req.user.userId, id = owed ? d.fromId : d.toId;
    const person = net.get(id) || { personId: id, name: owed ? d.from : d.to, cents: 0 };
    person.cents += Math.round(d.amount*100) * (owed ? 1 : -1); net.set(id, person);
  }
  const whoOwesMe = [], whoIOweTo = [];
  net.forEach(p => { if (p.cents) (p.cents > 0 ? whoOwesMe : whoIOweTo).push({ personId:p.personId,name:p.name,amount:Math.abs(p.cents)/100 }); });
  res.json({ whoOwesMe, whoIOweTo });
});
