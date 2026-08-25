import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Mail, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react';
import { Language, Project, ProjectMember, ProjectRole, ScreenType, User } from '../../../shared/types';

interface MemberRoleListProps {
  project: Project;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  members: ProjectMember[];
  roles: ProjectRole[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onInviteMember: (email: string, roleId: number) => Promise<boolean>;
  onUpdateMemberRole: (memberId: number, roleId: number) => Promise<boolean>;
  onRemoveMember: (memberId: number) => Promise<boolean>;
  onLeaveProject: () => void;
  currentUser: User;
}

const roleLabel = (role: string, isVi: boolean) => {
  const labels: Record<string, { vi: string; en: string }> = {
    PROJECT_MANAGER: { vi: 'Quản lý dự án', en: 'Project manager' },
    BUSINESS_ANALYST: { vi: 'Chuyên viên phân tích nghiệp vụ', en: 'Business analyst' },
    DEVELOPER: { vi: 'Lập trình viên', en: 'Developer' },
    MEMBER: { vi: 'Thành viên', en: 'Member' },
    TESTER: { vi: 'Kiểm thử viên', en: 'Tester' },
  };
  return labels[role]?.[isVi ? 'vi' : 'en'] || role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (letter: string) => letter.toUpperCase());
};

export const MemberRoleList: React.FC<MemberRoleListProps> = ({
  project, projects, onSelectProject, members, roles, language, onNavigate, onInviteMember, onUpdateMemberRole, onRemoveMember, currentUser,
}) => {
  const isVi = language === 'vi';
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<number>(0);
  const [isInviting, setIsInviting] = useState(false);
  const [updatingMemberId, setUpdatingMemberId] = useState<number | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<number | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | number | null>(() => new URLSearchParams(window.location.search).get('project'));

  const defaultRoleId = useMemo(() => roles.find((role) => role.name === 'MEMBER')?.id || roles[0]?.id || 0, [roles]);
  const currentMember = members.find((member) => (currentUser.id != null && String(member.userId) === String(currentUser.id)) || member.email.toLocaleLowerCase() === currentUser.email.toLocaleLowerCase());
  const hasSystemAdminRole = ['ADMIN', 'SUPER_ADMIN'].includes(String(currentUser.role || '').toUpperCase());
// The client mirrors the API: manager controls invitations/roles; admins can only remove.
  const canManageRoles = currentMember?.role === 'PROJECT_MANAGER' || currentMember?.isOwner === true;
  const canRemoveMembers = canManageRoles || hasSystemAdminRole;

  // The selected project is encoded in the URL so browser reload keeps the same member list.
  useEffect(() => {
    if (selectedProjectId === null) return;
    const selectedProject = projects.find((item) => String(item.id) === String(selectedProjectId));
    if (selectedProject) onSelectProject(selectedProject);
  }, [selectedProjectId, projects, onSelectProject]);
  useEffect(() => {
    if (isInviteModalOpen && !roles.some((role) => role.id === selectedRoleId)) setSelectedRoleId(defaultRoleId);
  }, [isInviteModalOpen, roles, selectedRoleId, defaultRoleId]);

  const openInvite = () => {
    setInviteEmail('');
    setInviteError('');
    setSelectedRoleId(defaultRoleId);
    setIsInviteModalOpen(true);
  };

  const handleInviteSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setInviteError(isVi ? 'Nhập địa chỉ email hợp lệ.' : 'Enter a valid email address.');
      return;
    }
    if (!selectedRoleId) {
      setInviteError(isVi ? 'Chọn vai trò cho thành viên.' : 'Choose a role for the member.');
      return;
    }
    setIsInviting(true);
    const sent = await onInviteMember(email, selectedRoleId);
    setIsInviting(false);
    if (sent) setIsInviteModalOpen(false);
  };

  const updateRole = async (member: ProjectMember, roleId: number) => {
    if (roleId === member.roleId || member.isOwner) return;
    setUpdatingMemberId(member.id);
    await onUpdateMemberRole(member.id, roleId);
    setUpdatingMemberId(null);
  };

  const removeMember = async (member: ProjectMember) => {
    if (!window.confirm(isVi ? `Xóa ${member.fullName || member.email} khỏi dự án?` : `Remove ${member.fullName || member.email} from this project?`)) return;
    setRemovingMemberId(member.id);
    await onRemoveMember(member.id);
    setRemovingMemberId(null);
  };

  if (selectedProjectId === null) {
    return (
      <div className="space-y-5 pb-24 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-medium text-[#434654]"><button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">{isVi ? 'Dự án' : 'Projects'}</button><ChevronRight className="w-3.5 h-3.5 text-[#737685]" /><span className="text-[#0052cc] font-bold">{isVi ? 'Thành viên' : 'Members'}</span></div>
        <header className="bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs"><div className="flex items-center gap-3"><div className="p-2.5 rounded-xl bg-[#e9edff] text-[#0052cc]"><Users className="w-5 h-5" /></div><div><h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">{isVi ? 'Chọn dự án để xem thành viên' : 'Choose a project to view members'}</h1><p className="mt-0.5 text-xs text-[#737685]">{isVi ? 'Mỗi dự án có danh sách thành viên và quyền riêng.' : 'Each project has its own members and access roles.'}</p></div></div></header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{projects.map((item) => <button key={item.id} type="button" onClick={() => { const url = new URL(window.location.href); url.searchParams.set('project', String(item.id)); window.history.replaceState({}, '', url); setSelectedProjectId(item.id); onSelectProject(item); }} className="rounded-2xl border border-[#c3c6d6]/60 bg-white p-5 text-left shadow-xs transition-all hover:border-[#0052cc] hover:shadow-md"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0052cc] text-xs font-black text-white">{item.code.slice(0, 2)}</span><div className="min-w-0"><h2 className="truncate text-sm font-bold text-[#051a3e]">{item.name}</h2><p className="mt-1 text-xs text-[#576377] truncate">{item.description || (isVi ? 'Không có mô tả' : 'No description')}</p></div></div><p className="mt-4 text-xs font-bold text-[#0052cc]">{isVi ? 'Xem thành viên →' : 'View members →'}</p></button>)}</div>
      </div>
    );
  }
  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">{isVi ? 'Dự án' : 'Projects'}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <button onClick={() => onNavigate('checklists')} className="text-[#051a3e] font-semibold hover:text-[#003d9b] hover:underline transition-colors cursor-pointer">{project.name}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Thành viên và quyền' : 'Members & access'}</span>
      </div>

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#e9edff] text-[#0052cc]"><Users className="w-5 h-5" /></div>
          <div><h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">{isVi ? 'Thành viên dự án' : 'Project members'}</h1><p className="mt-0.5 text-xs text-[#737685]">{isVi ? 'Quản lý vai trò và lời mời trong dự án này.' : 'Manage roles and invitations for this project.'}</p></div>
        </div>
{canManageRoles && <button onClick={openInvite} className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"><UserPlus className="w-4 h-4" />{isVi ? 'Mời thành viên' : 'Invite member'}</button>}
      </header>

      {!canManageRoles && <div className="flex items-center gap-2 rounded-xl border border-[#c3c6d6]/60 bg-[#f1f3ff] px-4 py-3 text-xs text-[#535f73]"><ShieldCheck className="h-4 w-4 text-[#0052cc]" />{canRemoveMembers ? (isVi ? 'Bạn có thể xóa thành viên, nhưng chỉ Quản lý dự án mới được mời hoặc đổi vai trò.' : 'You may remove members, but only a project manager can invite or change roles.') : (isVi ? 'Chỉ Quản lý dự án mới được mời hoặc đổi vai trò; chỉ Quản lý dự án, Quản trị viên và Siêu quản trị viên được xóa thành viên.' : 'Only project managers can invite or change roles; only project managers, admins, and super admins can remove members.')}</div>}

      <div className="bg-white rounded-2xl border border-[#c3c6d6]/60 shadow-xs overflow-x-auto">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead><tr className="bg-[#f1f3ff] text-[#434654] text-[11px] font-bold uppercase tracking-wider border-b border-[#c3c6d6]/60"><th className="py-3.5 px-5">{isVi ? 'Thành viên' : 'Member'}</th><th className="py-3.5 px-4">{isVi ? 'Vai trò' : 'Role'}</th><th className="py-3.5 px-5 text-right">{isVi ? 'Thao tác' : 'Actions'}</th></tr></thead>
          <tbody className="divide-y divide-[#c3c6d6]/40 text-xs">
            {members.map((member) => {
              const name = member.fullName?.trim() || member.email;
              const isCurrentUser = String(member.userId) === String(currentUser.id);
              const locked = !canManageRoles || member.isOwner || isCurrentUser;
              return <tr key={member.id} className="hover:bg-[#f1f3ff]/60 transition-colors">
                <td className="py-4 px-5"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-xs">{name.slice(0, 2).toUpperCase()}</div><div><div className="flex items-center gap-2"><span className="font-bold text-sm text-[#051a3e]">{name}</span>{member.isOwner && <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">{isVi ? 'Chủ dự án' : 'Owner'}</span>}{isCurrentUser && <span className="text-[10px] font-semibold text-[#0052cc]">{isVi ? '(Bạn)' : '(You)'}</span>}</div><p className="text-[11px] text-[#737685]">{member.email}</p></div></div></td>
                <td className="py-4 px-4"><select value={member.roleId} disabled={locked || updatingMemberId === member.id} onChange={(event) => updateRole(member, Number(event.target.value))} className="min-w-44 rounded-xl border border-[#c3c6d6]/60 bg-[#f1f3ff] px-2.5 py-2 text-xs font-semibold text-[#051a3e] disabled:cursor-not-allowed disabled:opacity-100">{roles.map((role) => <option key={role.id} value={role.id}>{roleLabel(role.name, isVi)}</option>)}</select></td>
                <td className="py-4 px-5 text-right">{canRemoveMembers && !member.isOwner && !isCurrentUser ? <button disabled={removingMemberId === member.id} onClick={() => removeMember(member)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-50" title={isVi ? 'Xóa thành viên' : 'Remove member'}><Trash2 className="w-4 h-4" /></button> : <span className="text-[#a0a5af]">—</span>}</td>
              </tr>;
            })}
            {members.length === 0 && <tr><td colSpan={3} className="py-12 text-center text-xs text-[#737685]">{isVi ? 'Chưa có thành viên nào trong dự án.' : 'There are no members in this project yet.'}</td></tr>}
          </tbody>
        </table>
      </div>

      {isInviteModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"><div role="dialog" aria-modal="true" aria-labelledby="invite-title" className="w-full max-w-md overflow-hidden rounded-2xl border border-[#c3c6d6]/60 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#c3c6d6]/60 bg-[#faf9ff] px-6 py-5"><div><h2 id="invite-title" className="text-lg font-bold text-[#051a3e]">{isVi ? 'Mời thành viên' : 'Invite member'}</h2><p className="mt-1 text-xs text-[#737685]">{isVi ? `Thêm người vào dự án ${project.name}.` : `Add a person to ${project.name}.`}</p></div><button type="button" onClick={() => setIsInviteModalOpen(false)} className="rounded-lg p-1 text-[#737685] hover:bg-[#e9edff] hover:text-[#051a3e]" aria-label={isVi ? 'Đóng' : 'Close'}><X className="h-5 w-5" /></button></div>
        <form noValidate onSubmit={handleInviteSubmit} className="space-y-5 p-6"><div><label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#434654]">{isVi ? 'Địa chỉ email' : 'Email address'} *</label><div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737685]" /><input type="email" value={inviteEmail} onChange={(event) => { setInviteEmail(event.target.value); setInviteError(''); }} placeholder={isVi ? 'ten@congty.com' : 'name@company.com'} className="w-full rounded-xl border border-[#c3c6d6]/70 bg-[#f1f3ff] py-2.5 pl-10 pr-4 text-sm text-[#051a3e] outline-none focus:border-[#0052cc] focus:bg-white" autoFocus /></div></div><div><label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#434654]">{isVi ? 'Vai trò trong dự án' : 'Project role'} *</label><select value={selectedRoleId} onChange={(event) => { setSelectedRoleId(Number(event.target.value)); setInviteError(''); }} className="w-full rounded-xl border border-[#c3c6d6]/70 bg-[#f1f3ff] px-3 py-2.5 text-sm font-medium text-[#051a3e] outline-none focus:border-[#0052cc] focus:bg-white">{roles.map((role) => <option key={role.id} value={role.id}>{roleLabel(role.name, isVi)}</option>)}</select><p className="mt-1.5 text-[11px] text-[#737685]">{isVi ? 'Quản lý dự án có thể quản lý thành viên và lời mời.' : 'Project managers can manage members and invitations.'}</p></div>{inviteError && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{inviteError}</p>}<div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setIsInviteModalOpen(false)} className="rounded-xl px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100">{isVi ? 'Hủy' : 'Cancel'}</button><button type="submit" disabled={isInviting || !roles.length} className="rounded-xl bg-[#003d9b] px-4 py-2 text-xs font-bold text-white hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:opacity-60">{isInviting ? (isVi ? 'Đang gửi…' : 'Sending…') : (isVi ? 'Gửi lời mời' : 'Send invite')}</button></div></form>
      </div></div>}
    </div>
  );
};