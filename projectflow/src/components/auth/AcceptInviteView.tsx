import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import { Language, ScreenType } from '../../types';

interface AcceptInviteViewProps {
  onNavigate: (screen: ScreenType) => void;
  onAcceptSuccess: () => void;
  language: Language;
  onAcceptToken: (token: string) => Promise<void>;
}

export const AcceptInviteView: React.FC<AcceptInviteViewProps> = ({
  onNavigate,
  onAcceptSuccess,
  language,
  onAcceptToken,
}) => {
  const isVi = language === 'vi';
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setErrorMsg(isVi ? 'Vui lòng nhập mã lời mời hợp lệ' : 'Please enter a valid invitation token');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await onAcceptToken(token.trim());
      onAcceptSuccess();
    } catch (err: any) {
      setErrorMsg(err.message || (isVi ? 'Mã lời mời không hợp lệ hoặc đã hết hạn.' : 'Invalid or expired invitation token.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-4 bg-auth-gradient">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#c3c6d6]/60 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#e9edff] text-[#0052cc] mb-1">
            <Users className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-[#003d9b] tracking-tight">ProjectFlow</h1>
          <h2 className="text-xl font-bold text-[#051a3e]">
            {isVi ? 'Tham gia Dự án' : 'Accept Project Invitation'}
          </h2>
          <p className="text-xs text-[#576377]">
            {isVi 
              ? 'Nhập mã lời mời bạn nhận được qua email để gia nhập nhóm làm việc.' 
              : 'Enter the invitation code sent to your email to join the workspace team.'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Mã Token Lời mời *' : 'Invitation Token *'}
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="VD: inv_sec_xxxxxxxxxxxx"
              className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:bg-white focus:border-[#0052cc] rounded-xl p-2.5 text-[#051a3e] font-mono focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#003d9b] hover:bg-[#0052cc] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
          >
            <span>{loading ? (isVi ? 'Đang xử lý...' : 'Verifying...') : (isVi ? 'Chấp nhận lời mời' : 'Join Project')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-[#576377]">
          <button
            onClick={() => onNavigate('dashboard')}
            className="font-bold text-[#0052cc] hover:underline cursor-pointer"
          >
            {isVi ? '← Quay về Bảng điều khiển' : '← Back to Dashboard'}
          </button>
        </div>
      </div>
    </div>
  );
};
