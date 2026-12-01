import ActivityLog from '../models/activityLog.js';
export const logActivity = ({ userId, groupId, actionType, entityType = null, entityId = null, details = {}, transaction }) => ActivityLog.create({ user_id: userId, group_id: groupId, action_type: actionType, entity_type: entityType, entity_id: entityId, details }, { transaction });
