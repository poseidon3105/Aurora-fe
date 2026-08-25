import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  ChevronRight, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Layers, 
  ArrowRight,
  Edit3, 
  Trash2
} from 'lucide-react';
import { Checklist, Language, Project, ScreenType, User } from '../types';

interface ChecklistsViewProps {
  project: Project;
  checklists: Checklist[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onCreateChecklist: (data: { title: string; description?: string; dueDate?: string }) => void;
  onUpdateChecklist: (checklistId: number, data: { title?: string; description?: string; dueDate?: string }) => void;
  onChangeChecklistStatus: (checklistId: number, status: 'OPEN' | 'IN_PROGRESS' | 'DONE') => void;
  onDeleteChecklist: (checklistId: number) => void;
  onOpenKanbanWithChecklist?: (checklistId: number) => void;
  currentUser: User;
}

export const ChecklistsView: React.FC<ChecklistsViewProps> = ({
  project,
  checklists,
  language,
  onNavigate,
  onCreateChecklist,
  onUpdateChecklist,
  onChangeChecklistStatus,
  onDeleteChecklist,
  onOpenKanbanWithChecklist,
}) => {
  const isVi = language === 'vi';
  const [filterStatus, setFilterStatus] = useState<'all' | 'OPEN' | 'IN_PROGRESS' | 'DONE'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [editingChecklist, setEditingChecklist] = useState<Checklist | null>(null);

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

  const openEditModal = (c: Checklist) => {
    setEditingChecklist(c);
    setNewTitle(c.title);
    setNewDescription(c.description || '');
    setNewDueDate(c.dueDate ? c.dueDate.split('T')[0] : '');
  };

  return (
    <div className="space-y-6 pb-24 max-w-6xl mx-auto">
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
        <span className="text-[#0052cc] font-bold">{isVi ? 'Danh sách kiểm tra & Mục tiêu' : 'Checklists & Milestones'}</span>
      </div>

      {/* Page Header */}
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
          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-[#f1f3ff] p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'all' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73] hover:text-[#003d9b]'}`}
            >
              {isVi ? 'Tất cả' : 'All'}
            </button>
            <button
              onClick={() => setFilterStatus('OPEN')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'OPEN' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73] hover:text-[#003d9b]'}`}
            >
              OPEN
            </button>
            <button
              onClick={() => setFilterStatus('IN_PROGRESS')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'IN_PROGRESS' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73] hover:text-[#003d9b]'}`}
            >
              IN PROGRESS
            </button>
            <button
              onClick={() => setFilterStatus('DONE')}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${filterStatus === 'DONE' ? 'bg-white text-[#0052cc] shadow-xs' : 'text-[#535f73] hover:text-[#003d9b]'}`}
            >
              DONE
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
            <span>{isVi ? 'Thêm Checklist' : 'New Checklist'}</span>
          </button>
        </div>
      </header>

      {/* Checklist Cards List */}
      <div className="space-y-4">
        {filteredChecklists.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-[#c3c6d6] p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#e9edff] text-[#0052cc] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#051a3e]">
              {isVi ? 'Chưa có danh sách kiểm tra nào' : 'No checklists found'}
            </h3>
            <p className="text-xs text-[#737685] max-w-sm mx-auto">
              {isVi 
                ? 'Tạo danh sách kiểm tra đầu tiên để phân nhóm và quản lý các công việc trong dự án của bạn.' 
                : 'Create your first checklist to organize tasks into structured milestones.'}
            </p>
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
            const progress = total > 0 ? Math.round((completed / total) * 100) : c.status === 'DONE' ? 100 : 0;

            let statusBadge = (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700">
                <Clock className="w-3 h-3 mr-1 text-slate-500" />
                OPEN
              </span>
            );
            if (c.status === 'IN_PROGRESS') {
              statusBadge = (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-100 text-blue-800">
                  <Layers className="w-3 h-3 mr-1 text-blue-600" />
                  IN PROGRESS
                </span>
              );
            } else if (c.status === 'DONE') {
              statusBadge = (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                  DONE
                </span>
              );
            }

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-[#c3c6d6]/60 p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                {/* Left: Info */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {statusBadge}
                    <h3 className="text-base font-bold text-[#051a3e] group-hover:text-[#0052cc] transition-colors">
                      {c.title}
                    </h3>
                  </div>

                  {c.description && (
                    <p className="text-xs text-[#576377] line-clamp-2 max-w-2xl">
                      {c.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#737685] pt-1">
                    {c.dueDate && (
                      <div className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                        <Calendar className="w-3 h-3" />
                        <span>{isVi ? 'Hạn chót: ' : 'Due: '}{c.dueDate.split('T')[0]}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <CheckSquare className="w-3 h-3 text-[#0052cc]" />
                      <span>{completed}/{total} {isVi ? 'công việc hoàn thành' : 'tasks completed'}</span>
                    </div>
                  </div>
                </div>

                {/* Center: Progress Bar */}
                <div className="w-full md:w-48 shrink-0 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#434654]">
                    <span>{isVi ? 'Tiến độ' : 'Progress'}</span>
                    <span className="text-[#0052cc]">{progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f1f3ff] rounded-full overflow-hidden border border-[#c3c6d6]/40">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        progress === 100 ? 'bg-emerald-500' : 'bg-[#0052cc]'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <select
                    value={c.status}
                    onChange={(e) => onChangeChecklistStatus(c.id, e.target.value as 'OPEN' | 'IN_PROGRESS' | 'DONE')}
                    className="text-xs font-semibold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl px-2.5 py-1.5 text-[#051a3e] focus:outline-none focus:border-[#0052cc] cursor-pointer"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="DONE">DONE</option>
                  </select>

                  <button
                    onClick={() => {
                      if (onOpenKanbanWithChecklist) {
                        onOpenKanbanWithChecklist(c.id);
                      } else {
                        onNavigate('kanban');
                      }
                    }}
                    className="p-2 bg-[#e9edff] text-[#003d9b] hover:bg-[#d4e0f8] rounded-xl transition-colors cursor-pointer text-xs font-semibold flex items-center gap-1"
                    title={isVi ? 'Xem trên bảng Kanban' : 'View in Kanban'}
                  >
                    <span>Kanban</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => openEditModal(c)}
                    className="p-2 text-[#535f73] hover:text-[#003d9b] hover:bg-[#f1f3ff] rounded-xl transition-colors cursor-pointer"
                    title={isVi ? 'Chỉnh sửa' : 'Edit'}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm(isVi ? 'Bạn có chắc muốn xóa checklist này?' : 'Are you sure you want to delete this checklist?')) {
                        onDeleteChecklist(c.id);
                      }
                    }}
                    className="p-2 text-[#ba1a1a] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                    title={isVi ? 'Xóa' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Modal */}
      {(isCreateModalOpen || editingChecklist) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
              <h2 className="text-base font-bold text-[#051a3e]">
                {editingChecklist 
                  ? (isVi ? 'Chỉnh sửa Checklist' : 'Edit Checklist')
                  : (isVi ? 'Tạo Checklist mới' : 'Create New Checklist')}
              </h2>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setEditingChecklist(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={editingChecklist ? handleUpdateSubmit : handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Tiêu đề Checklist *' : 'Checklist Title *'}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isVi ? 'VD: Giai đoạn 1 - Xác thực & Phân quyền' : 'e.g. Milestone 1 - Auth & Roles'}
                  className="w-full text-xs sm:text-sm bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Mô tả chi tiết' : 'Description'}
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={isVi ? 'Mục tiêu bàn giao của giai đoạn này...' : 'Milestone objectives and deliverables...'}
                  className="w-full text-xs bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none min-h-[80px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                  {isVi ? 'Hạn chót hoàn thành' : 'Due Date'}
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full text-xs bg-[#f1f3ff] border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setEditingChecklist(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-[#535f73] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  {isVi ? 'Hủy' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {editingChecklist ? (isVi ? 'Lưu thay đổi' : 'Save Changes') : (isVi ? 'Tạo mới' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
