import { ScreenType } from '../shared/types';
import { routes } from './router';

export function screenToPath(screen: ScreenType, issueId?: string): string {
  switch (screen) {
    case 'dashboard':
      return routes.dashboard;
    case 'project-picker':
      return '/projects';
    case 'kanban':
      return routes.kanban;
    case 'checklists':
      return routes.checklists;
    case 'issue-detail':
      return issueId ? `/issues/${issueId}` : routes.dashboard;
    case 'project-members':
      return routes.projectMembers;
    case 'notifications':
      return routes.notifications;
    case 'profile':
      return routes.profile;
    case 'sign-in':
      return routes.signIn;
    case 'sign-up':
      return routes.signUp;
    case 'forgot-password':
      return routes.forgotPassword;
    case 'otp-verification':
      return routes.otpVerification;
    case 'reset-password':
      return routes.resetPassword;
    case 'accept-invite':
      return routes.acceptInvite;
    default:
      return routes.dashboard;
  }
}

export function pathToScreen(pathname: string): ScreenType {
  if (pathname.startsWith('/issues/')) return 'issue-detail';
  if (pathname === '/projects') return 'project-picker';
  if (pathname === routes.kanban) return 'kanban';
  if (pathname === routes.checklists) return 'checklists';
  if (pathname === routes.projectMembers) return 'project-members';
  if (pathname === routes.notifications) return 'notifications';
  if (pathname === routes.profile) return 'profile';
  if (pathname === routes.signIn) return 'sign-in';
  if (pathname === routes.signUp) return 'sign-up';
  if (pathname === routes.forgotPassword) return 'forgot-password';
  if (pathname === routes.otpVerification) return 'otp-verification';
  if (pathname === routes.resetPassword) return 'reset-password';
  if (pathname === routes.acceptInvite) return 'accept-invite';
  return 'dashboard';
}

export const authScreens: ScreenType[] = [
  'sign-in',
  'sign-up',
  'forgot-password',
  'otp-verification',
  'reset-password',
  'accept-invite',
];

export function isAuthScreen(screen: ScreenType): boolean {
  return authScreens.includes(screen);
}
