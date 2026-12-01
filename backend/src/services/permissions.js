export const canManageMovement = (userId, membership, payerId) => Boolean(membership && (Number(userId) === Number(payerId) || membership.role === 'admin'));
export const isAdministrator = (userId, group, membership) => Boolean(membership && (membership.role === 'admin' || Number(group.creator_id) === Number(userId)));
