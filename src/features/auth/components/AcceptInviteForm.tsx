import React, { useState } from 'react';
import { Users, ArrowRight, AlertCircle, X } from 'lucide-react';
import { Language, ScreenType } from '../../../shared/types';
import { api } from '../../../shared/services/api';
import { AuroraLogo } from '../../../shared/components/common/AuroraLogo';
import { tokenStore } from '../../../lib/axios';

interface AcceptInviteFormProps {
  onNavigate: (screen: ScreenType) => void;
  onAcceptSuccess: () => void;
  onDeclineSuccess: () => void;
  language: Language;
}

export const AcceptInviteForm: React.FC<AcceptInviteFormProps> = ({
  onNavigate,
  onAcceptSuccess,
  onDeclineSuccess,
  language,
}) => {
  const isVi = language === 'vi';
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token')?.trim() || window.sessionStorage.getItem('aurora.invitation-token') || '');
  const [loadingAction, setLoadingAction] = useState<'accept' | 'decline' | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (token) window.sessionStorage.setItem('aurora.invitation-token', token);
  }, [token]);

  const ensureAuthenticated = () => {
    if (tokenStore.hasSession()) return true;
    setErrorMsg(isVi ? 'Hãy đăng nhập bằng đúng email đã nhận lời mời để tiếp tục.' : 'Sign in with the email that received this invitation to continue.');
    return false;
  };

  const handleAccept = async () => {
    if (!token) {
      setErrorMsg(isVi ? 'Liên kết lời mời không hợp lệ hoặc thiếu token.' : 'This invitation link is invalid or missing its token.');
      return;
    }
    if (!ensureAuthenticated()) return;
    setLoadingAction('accept');
    setErrorMsg('');
    try {
      await api.acceptInvitation(token);
      onAcceptSuccess();
    } catch (error: any) {
      setErrorMsg(error?.response?.data?.message || (isVi ? 'Không thể chấp nhận lời mời.' : 'Unable to accept this invitation.'));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDecline = async () => {
    if (!token) {
      setErrorMsg(isVi ? 'Liên kết lời mời không hợp lệ hoặc thiếu token.' : 'This invitation link is invalid or missing its token.');
      return;
    }
    if (!ensureAuthenticated()) return;
    setLoadingAction('decline');
    setErrorMsg('');
    try {
      await api.declineInvitation(token);
      onDeclineSuccess();
    } catch (error: any) {
      setErrorMsg(error?.response?.data?.message || (isVi ? 'Không thể từ chối lời mời.' : 'Unable to decline this invitation.'));
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-[#c3c6d6]/60 bg-white p-6 shadow-xl sm:p-8">
      <div className="text-center">
        <div className="mb-4 flex items-center justify-center gap-2"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e9edff] text-[#0052cc]"><Users className="h-6 w-6" /></div><AuroraLogo /></div>
        <h1 className="text-2xl font-bold tracking-tight text-[#051a3e]">{isVi ? 'Lời mời tham gia dự án' : 'Project invitation'}</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#576377]">{isVi ? 'Bạn đã được mời tham gia một dự án trên Aurora. Bạn có muốn tham gia không?' : 'You have been invited to join a project on Aurora. Would you like to join?'}</p>
      </div>

      {!tokenStore.hasSession() && <div className="mt-6 rounded-xl border border-[#c3c6d6]/60 bg-[#f1f3ff] px-4 py-3 text-xs leading-relaxed text-[#434654]"><p>{isVi ? 'Đăng nhập hoặc đăng ký bằng đúng email nhận lời mời. Liên kết này sẽ được giữ lại sau khi xác thực.' : 'Sign in or create an account with the invited email. This link will be retained after authentication.'}</p><div className="mt-3 flex justify-center gap-2"><button type="button" onClick={() => onNavigate('sign-in')} className="rounded-lg bg-[#003d9b] px-3 py-2 font-bold text-white">{isVi ? 'Đăng nhập' : 'Sign in'}</button><button type="button" onClick={() => onNavigate('sign-up')} className="rounded-lg border border-[#0052cc] px-3 py-2 font-bold text-[#0052cc]">{isVi ? 'Đăng ký' : 'Sign up'}</button></div></div>}

      {errorMsg && <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{errorMsg}</div>}

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button type="button" onClick={handleDecline} disabled={loadingAction !== null || !tokenStore.hasSession()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#c3c6d6] bg-white px-4 py-3 text-sm font-bold text-[#535f73] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"><X className="h-4 w-4" />{loadingAction === 'decline' ? (isVi ? 'Đang từ chối…' : 'Declining…') : (isVi ? 'Từ chối' : 'Decline')}</button>
        <button type="button" onClick={handleAccept} disabled={loadingAction !== null || !tokenStore.hasSession()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#003d9b] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:opacity-50"><span>{loadingAction === 'accept' ? (isVi ? 'Đang tham gia…' : 'Joining…') : (isVi ? 'Chấp nhận lời mời' : 'Accept invitation')}</span><ArrowRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
};