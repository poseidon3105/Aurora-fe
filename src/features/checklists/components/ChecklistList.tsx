import React, { useEffect, useRef, useState } from 'react';
import { CheckSquare, Plus, ChevronRight, Calendar, CheckCircle2, Clock, Layers, ArrowRight, Edit3, Trash2, MoreHorizontal } from 'lucide-react';
import { Checklist, Language, Project, ScreenType, User } from '../../../shared/types';
import { formatDate } from '../../../lib/utils';

const checklistStatusLabel = (status: 'OPEN' | 'IN_PROGRESS' | 'DONE', isVi: boolean) => {
  if (!isVi) return status === 'IN_PROGRESS' ? 'IN PROGRESS' : status;
  if (status === 'OPEN') return 'Mở';
  if (status === 'IN_PROGRESS') return 'Đang thực hiện';
  return 'Hoàn thành';
};

interface ChecklistListProps {
  project: Project;
  checklists: Checklist[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onCreateChecklist: (data: { title: string; description?: string; dueDate?: string }) => void;
  onUpdateChecklist: (checklistId: number, data: { title?: string; description?: string; dueDate?: string }) => void;
  onChangeChecklistStatus: (checklistId: number, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') => void;
  onDeleteChecklist: (checklistId: number) => void;
  onOpenKanbanWithChecklist?: (checklistId: number) => void;
  onOpenProjectOverview?: () => void;
  currentUser: User;
}

export const ChecklistList: React.FC<ChecklistListProps> = ({
  project,
  checklists,
  language,
  onNavigate,
  onCreateChecklist,
  onUpdateChecklist,
  onChangeChecklistStatus,
  onDeleteChecklist,
  onOpenKanbanWithChecklist,
  onOpenProjectOverview,
}) => {
  const isVi = language === 'vi';
  const [filterStatus, setFilterStatus] = useState<'all' | 'OPEN' | 'IN_PROGRESS' | 'DONE'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [editingChecklist, setEditingChecklist] = useState<Checklist | null>(null);
  const [openActionChecklistId, setOpenActionChecklistId] = useState<number | null>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) setOpenActionChecklistId(null);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);
  const openChecklistEditor = (checklist: Checklist) => {
    setEditingChecklist(checklist);
    setNewTitle(checklist.title);
    setNewDescription(checklist.description || '');
    setNewDueDate(checklist.dueDate ? checklist.dueDate.slice(0, 10) : '');
    setOpenActionChecklistId(null);
  };
  const filteredChecklists = checklists.filter((c) => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateChecklist({
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      dueDate: newDueDate || undefined,
    });
    setNewTitle('');
    setNewDescription('');
    setNewDueDate('');
    setIsCreateModalOpen(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChecklist || !newTitle.trim()) return;
    onUpdateChecklist(editingChecklist.id, {
      title: newTitle.trim(),
      description: newDescription.trim() || undefined,
      dueDate: newDueDate || undefined,
    });
    setEditingChecklist(null);
    setNewTitle('');
    setNewDescription('');
    setNewDueDate('');
  };

  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">
          {isVi ? 'Dự án' : 'Projects'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <button onClick={() => onOpenProjectOverview?.()} className="text-[#051a3e] font-semibold hover:text-[#003d9b] hover:underline transition-colors cursor-pointer">{project.name}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Danh sách kiểm tra & Mục tiêu' : 'Checklists & Milestones'}</span>
      </div>

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#e9edff] text-[#0052cc]">
              <CheckSquare className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#051a3e] tracking-tight">
              {isVi ? 'Danh sách kiểm tra dự án' : 'Project Checklists'}
            </h1>
          </div>
          <p className="text-xs text-[#576377] mt-1">
            {isVi 
              ? 'Quản lý các danh mục công việc, mốc bàn giao và trạng thái hoàn thành tổng thể.' 
              : 'Organize tasks into structured milestones and track milestone delivery status.'}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1 bg-[#f1f3ff] p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'all' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {isVi ? 'Tất cả' : 'All'}
            </button>
            <button
              onClick={() => setFilterStatus('OPEN')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'OPEN' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {checklistStatusLabel('OPEN', isVi)}
            </button>
            <button
              onClick={() => setFilterStatus('IN_PROGRESS')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'IN_PROGRESS' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {checklistStatusLabel('IN_PROGRESS', isVi)}
            </button>
            <button
              onClick={() => setFilterStatus('DONE')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'DONE' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73]'}`}
            >
              {checklistStatusLabel('DONE', isVi)}
            </button>
          </div>

          <button
            onClick={() => {
              setNewTitle('');
              setNewDescription('');
              setNewDueDate('');
              setIsCreateModalOpen(true);
            }}
            className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-semibold text-xs py-2 px-3.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{isVi ? 'Thêm danh sách' : 'New checklist'}</span>
          </button>
        </div>
      </header>

      <div className="space-y-4">
        {filteredChecklists.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-[#c3c6d6] p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#e9edff] text-[#0052cc] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#051a3e]">
              {isVi ? 'Chưa có danh sách kiểm tra nào' : 'No checklists found'}
            </h3>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#0052cc] text-white font-semibold text-xs py-2 px-4 rounded-xl shadow-xs hover:bg-[#003d9b] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isVi ? 'Tạo danh sách mới' : 'Create checklist'}</span>
            </button>
          </div>
        ) : (
          filteredChecklists.map((c) => {
            const total = c.totalTasks || 0;
            const completed = c.completedTasks || 0;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-[#c3c6d6]/60 p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#e9edff] text-[#003d9b]">
                      {checklistStatusLabel(c.status, isVi)}
                    </span>
                    <h3 className="text-base font-bold text-[#051a3e] group-hover:text-[#0052cc] transition-colors">
                      {c.title}
                    </h3>
                  </div>
                  {c.description && <p className="text-xs text-[#576377] line-clamp-2">{c.description}</p>}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#737685] pt-1">
                    {c.dueDate && (
                      <div className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                        <Calendar className="w-3 h-3" />
                        <span>{isVi ? 'Hạn: ' : 'Due: '}{formatDate(c.dueDate)}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <CheckSquare className="w-3 h-3 text-[#0052cc]" />
                      <span>{completed}/{total} {isVi ? 'hoàn thành' : 'completed'}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-48 shrink-0 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#434654]">
                    <span>{isVi ? 'Tiến độ' : 'Progress'}</span>
                    <span className="text-[#0052cc]">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f1f3ff] rounded-full overflow-hidden border border-[#c3c6d6]/40">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-[#0052cc]'}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 border-t border-slate-100 pt-3 md:border-t-0 md:pt-0">
                  <button type="button" onClick={() => onOpenKanbanWithChecklist?.(c.id)} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-[#e9edff] px-4 text-xs font-semibold text-[#003d9b] transition-colors hover:bg-[#d4e0f8]">
                    <span>Kanban</span><ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <div ref={openActionChecklistId === c.id ? actionMenuRef : undefined} className="relative">
                    <button type="button" onClick={() => setOpenActionChecklistId((current) => current === c.id ? null : c.id)} className={`grid h-11 w-11 place-items-center rounded-xl border text-[#42526e] transition-colors ${openActionChecklistId === c.id ? 'border-[#0052cc] bg-[#e9edff] text-[#003d9b]' : 'border-[#c3c6d6]/60 bg-white hover:border-[#0052cc] hover:bg-[#f1f3ff]'}`} aria-label={isVi ? 'Thao tác checklist' : 'Checklist actions'} aria-expanded={openActionChecklistId === c.id}>
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                    {openActionChecklistId === c.id && <div className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 overflow-hidden rounded-xl border border-[#c3c6d6]/70 bg-white py-1.5 shadow-xl">
                      <button type="button" onClick={() => openChecklistEditor(c)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold text-[#26354d] hover:bg-[#f1f3ff]"><Edit3 className="h-4 w-4" />{isVi ? 'Cập nhật checklist' : 'Edit checklist'}</button>
                      <div className="mx-3 border-t border-slate-100" />
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-[#737685]">{isVi ? 'Cập nhật trạng thái' : 'Update status'}</p>
                      {(['OPEN', 'IN_PROGRESS', 'DONE'] as const).map((status) => <button key={status} type="button" onClick={() => { onChangeChecklistStatus(c.id, status); setOpenActionChecklistId(null); }} className={`flex w-full items-center px-3 py-2 text-left text-xs ${c.status === status ? 'bg-[#e9edff] font-bold text-[#003d9b]' : 'text-[#26354d] hover:bg-[#f1f3ff]'}`}>{checklistStatusLabel(status, isVi)}</button>)}
                      <div className="mx-3 border-t border-slate-100" />
                      <button type="button" onClick={() => { setOpenActionChecklistId(null); if (window.confirm(isVi ? 'Xóa checklist này?' : 'Delete this checklist?')) onDeleteChecklist(c.id); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" />{isVi ? 'Xóa checklist' : 'Delete checklist'}</button>
                    </div>}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {(isCreateModalOpen || editingChecklist) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
              <h2 className="text-base font-bold text-[#051a3e]">
                {editingChecklist ? (isVi ? 'Cập nhật danh sách kiểm tra' : 'Edit checklist') : (isVi ? 'Tạo danh sách kiểm tra' : 'Create new checklist')}
              </h2>
              <button onClick={() => { setIsCreateModalOpen(false); setEditingChecklist(null); }} className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer">✕</button>
            </div>
            <form noValidate onSubmit={editingChecklist ? handleUpdateSubmit : handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Tiêu đề danh sách *' : 'Checklist title *'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Sprint #5"
                  className="w-full text-xs sm:text-sm bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Mô tả chi tiết' : 'Description'}
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full text-xs bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:outline-none min-h-[80px]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#434654]">{isVi ? 'Hạn hoàn thành' : 'Due date'}</label>
                <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} className="w-full rounded-xl border border-[#c3c6d6]/80 bg-white p-2.5 text-xs text-[#051a3e] focus:border-[#0052cc] focus:outline-none" />
              </div>              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setIsCreateModalOpen(false); setEditingChecklist(null); }} className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl cursor-pointer">
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button type="submit" className="px-4 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl cursor-pointer">
                  {editingChecklist ? (isVi ? 'Lưu thay đổi' : 'Save changes') : (isVi ? 'Tạo mới' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
