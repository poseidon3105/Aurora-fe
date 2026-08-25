import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Shield, 
  Mail, 
  Calendar, 
  Trash2, 
  ChevronRight, 
  LogOut, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Language, Project, ProjectMember, ProjectRole, ScreenType, User } from '../types';

interface ProjectMembersViewProps {
  project: Project;
  members: ProjectMember[];
  roles: ProjectRole[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onInviteMember: (email: string, roleId: number) => void;
  onUpdateMemberRole: (memberId: number, roleId: number) => void;
  onRemoveMember: (memberId: number) => void;
  onLeaveProject: () => void;
  currentUser: User;
}

export const ProjectMembersView: React.FC<ProjectMembersViewProps> = ({
  project,
  members,
  roles,
  language,
  onNavigate,
  onInviteMember,
  onUpdateMemberRole,
  onRemoveMember,
  onLeaveProject,
  currentUser,
}) => {
  const isVi = language === 'vi';
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<number>(roles[1]?.id || 2);
  const [inviteError, setInviteError] = useState('');

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      setInviteError(isVi ? 'Vui lòng nhập email người nhận.' : 'Please enter an email address.');
      return;
    }
    onInviteMember(inviteEmail.trim(), selectedRoleId);
    setInviteEmail('');
    setIsInviteModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-24 max-w-5xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="hover:text-[#003d9b] transition-colors cursor-pointer"
        >
          {isVi ? 'Dự án' : 'Projects'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#051a3e] font-semibold">{project.name}</span>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Thành viên & Quyền hạn' : 'Members & Access'}</span>
      </div>

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#e9edff] text-[#0052cc]">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">
              {isVi ? 'Quản lý Thành viên Nhóm' : 'Team Members'}
            </h1>
          </div>
          <p className="text-xs text-[#576377] mt-1">
            {isVi 
              ? 'Mời thành viên mới, phân quyền vai trò (PROJECT_MANAGER / MEMBER) và quản lý quyền truy cập dự án.' 
              : 'Invite team members, assign project roles and manage permissions.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setInviteEmail('');
              setInviteError('');
              setIsInviteModalOpen(true);
            }}
            className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-semibold text-xs py-2 px-4 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isVi ? 'Mời Thành viên' : 'Invite Member'}</span>
          </button>
        </div>
      </header>

      {/* Members Table Card */}
      <div className="bg-white rounded-2xl border border-[#c3c6d6]/60 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#c3c6d6]/60 bg-[#faf9ff] flex justify-between items-center">
          <h2 className="text-sm font-bold text-[#051a3e] flex items-center gap-2">
            <span>{isVi ? 'Danh sách Thành viên' : 'Member List'}</span>
            <span className="px-2 py-0.5 rounded-full bg-[#e9edff] text-[#003d9b] text-xs font-bold">
              {members.length}
            </span>
          </h2>

          <button
            onClick={() => {
              if (window.confirm(isVi ? 'Bạn có chắc chắn muốn rời khỏi dự án này?' : 'Are you sure you want to leave this project?')) {
                onLeaveProject();
              }
            }}
            className="text-xs font-semibold text-[#ba1a1a] hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isVi ? 'Rời dự án' : 'Leave project'}</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#f1f3ff] text-[#434654] text-xs font-bold uppercase tracking-wider border-b border-[#c3c6d6]/60">
                <th className="py-3 px-4">{isVi ? 'Thành viên' : 'User'}</th>
                <th className="py-3 px-4">{isVi ? 'Vai trò trong dự án' : 'Project Role'}</th>
                <th className="py-3 px-4">{isVi ? 'Ngày tham gia' : 'Joined Date'}</th>
                <th className="py-3 px-4 text-right">{isVi ? 'Thao tác' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c3c6d6]/40 text-xs">
              {members.map((m) => {
                const isSelf = m.email === currentUser.email;

                return (
                  <tr key={m.id} className="hover:bg-[#f1f3ff]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-[#c3c6d6] bg-[#0052cc] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                          {m.avatarUrl ? (
                            <img src={m.avatarUrl} alt={m.fullName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span>{m.fullName.slice(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-[#051a3e] flex items-center gap-1.5">
                            <span>{m.fullName}</span>
                            {isSelf && (
                              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">
                                {isVi ? 'Bạn' : 'You'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#737685]">{m.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={m.roleId}
                        onChange={(e) => onUpdateMemberRole(m.id, Number(e.target.value))}
                        disabled={isSelf}
                        className="text-xs font-semibold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl px-2.5 py-1.5 text-[#051a3e] focus:outline-none focus:border-[#0052cc] cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-[#737685]">
                      {m.joinedAt ? m.joinedAt.split('T')[0] : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {!isSelf && (
                        <button
                          onClick={() => {
                            if (window.confirm(isVi ? `Xóa thành viên ${m.fullName} khỏi dự án?` : `Remove ${m.fullName} from project?`)) {
                              onRemoveMember(m.id);
                            }
                          }}
                          className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title={isVi ? 'Xóa thành viên' : 'Remove member'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
              <h2 className="text-base font-bold text-[#051a3e]">
                {isVi ? 'Mời thành viên vào dự án' : 'Invite Project Member'}
              </h2>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="p-6 space-y-4">
              {inviteError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{inviteError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Địa chỉ Email *' : 'Email Address *'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737685]" />
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="teammate@company.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#f1f3ff] border border-[#c3c6d6]/60 focus:border-[#0052cc] focus:bg-white rounded-xl text-xs sm:text-sm text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Vai trò phân quyền' : 'Project Role'}
                </label>
                <select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                  className="w-full text-xs sm:text-sm bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} - {r.description || ''}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] text-[#737685]">
                {isVi 
                  ? 'Một email chứa mã lời mời tham gia dự án sẽ được gửi đến hòm thư người nhận.' 
                  : 'An invitation link will be sent to the user email.'}
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {isVi ? 'Gửi lời mời' : 'Send Invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
