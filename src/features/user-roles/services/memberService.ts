import { api } from '../../../shared/services/api';
export const memberService = {
  list: api.members,
  invite: api.inviteMember,
  acceptInvite: api.acceptInvitation,
  updateRole: api.updateMemberRole,
  remove: api.removeMember,
  leave: api.leaveProject,
  roles: api.projectRoles,
};
