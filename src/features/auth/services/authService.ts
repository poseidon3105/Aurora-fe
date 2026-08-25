import { api } from '../../../shared/services/api';
export const authService = {
  login: api.login,
  googleLogin: api.googleLogin,
  register: api.register,
  verifyEmail: api.verifyEmail,
  resendOtp: api.resendOtp,
  forgotPassword: api.forgotPassword,
  verifyResetOtp: api.verifyResetOtp,
  resetPassword: api.resetPassword,
  logout: api.logout,
};
