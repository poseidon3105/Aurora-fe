import { api } from '../../../shared/services/api';
export const userService = {
  profile: api.profile,
  updateProfile: api.updateProfile,
  requestPasswordChange: api.requestPasswordChange,
  changePassword: api.changePassword,
  deleteAccount: api.deleteAccount,
};
