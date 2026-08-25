import React, { useState } from 'react';
import { Plus, Search, ChevronRight, Filter } from 'lucide-react';
import { Checklist, Issue, IssuePriority, IssueStatus, Language, Project, ScreenType, User } from '../../../shared/types';
import { TaskCard } from './TaskCard';
import { formatDate } from '../../../lib/utils';

interface KanbanBoardProps {
  issues: Issue[];
  onSelectIssue: (issue: Issue) => void;
  onUpdateIssueStatus: (issueId: string, newStatus: IssueStatus) => void;
  onOpenCreateModal: (defaultStatus?: IssueStatus) => void;
  onQuickCreateTask: (title: string, status: IssueStatus) => void;
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  currentUser: User;
  teamMembers: User[];
  projects: Project[];
  activeProject: Project;
  onSelectProject: (p: Project) => void;
  checklists: Checklist[];
  selectedChecklistId?: number | null;
  onSelectChecklist?: (id: number | null) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  issues,
  onSelectIssue,
  onUpdateIssueStatus,
  onOpenCreateModal,
  onQuickCreateTask,
  language,
  onNavigate,
  currentUser,
  teamMembers,
  projects,
  activeProject,
  onSelectProject,
  checklists = [],
  selectedChecklistId,
  onSelectChecklist,
}) => {
  const [boardSearch, setBoardSearch] = useState('');
  const [filterMyIssues, setFilterMyIssues] = useState(false);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [quickAddColumn, setQuickAddColumn] = useState<IssueStatus | null>(null);
  const [quickAddText, setQuickAddText] = useState('');
  const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);

  const isVi = language === 'vi';
  const selectedChecklist = checklists.find((checklist) => checklist.id === selectedChecklistId);

  // With no selected checklist, render one board for every task in the active project.

  const filteredIssues = issues.filter((issue) => {
    if (selectedChecklistId && issue.checklistId && issue.checklistId !== selectedChecklistId) {
      return false;
    }
    if (boardSearch.trim()) {
      const q = boardSearch.toLowerCase();
      const match =
        issue.title.toLowerCase().includes(q) ||
        issue.id.toLowerCase().includes(q) ||
        (issue.tag && issue.tag.toLowerCase().includes(q)) ||
        (issue.tags && issue.tags.some(t => t.name.toLowerCase().includes(q))) ||
        (issue.assignee?.name && issue.assignee.name.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (filterMyIssues) {
      if (issue.assignee?.email !== currentUser.email && issue.assignee?.name !== currentUser.name) return false;
    }
    if (filterPriority !== 'all') {
      if (issue.priority !== filterPriority) return false;
    }
    return true;
  });

  const columns: { id: IssueStatus; titleVi: string; titleEn: string; color: string; bgBadge: string }[] = [
    { id: 'todo', titleVi: 'CẦN LÀM', titleEn: 'TO DO', color: 'border-slate-300', bgBadge: 'bg-slate-200 text-slate-800' },
    { id: 'in-progress', titleVi: 'ĐANG THỰC HIỆN', titleEn: 'IN PROGRESS', color: 'border-blue-500', bgBadge: 'bg-blue-100 text-blue-800' },
    { id: 'review', titleVi: 'ĐANG KIỂM TRA', titleEn: 'IN REVIEW', color: 'border-amber-500', bgBadge: 'bg-amber-100 text-amber-800' },
    { id: 'done', titleVi: 'HOÀN THÀNH', titleEn: 'DONE', color: 'border-emerald-500', bgBadge: 'bg-emerald-100 text-emerald-800' },
  ];

  const handleQuickAddSubmit = (status: IssueStatus) => {
    if (!quickAddText.trim()) {
      setQuickAddColumn(null);
      return;
    }
    onQuickCreateTask(quickAddText.trim(), status);
    setQuickAddText('');
    setQuickAddColumn(null);
  };

  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button onClick={() => onNavigate('dashboard')} className="hover:text-[#003d9b] transition-colors cursor-pointer">{isVi ? 'Dự án' : 'Projects'}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <button onClick={() => onNavigate('checklists')} className="text-[#051a3e] font-semibold hover:text-[#003d9b] hover:underline transition-colors cursor-pointer">{activeProject?.name}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <button onClick={() => onNavigate('checklists')} className="text-[#051a3e] font-semibold hover:text-[#003d9b] hover:underline transition-colors cursor-pointer">{selectedChecklist?.title || (isVi ? 'Tất cả checklist' : 'All checklists')}</button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#0052cc] font-bold">{isVi ? 'Bảng Kanban' : 'Kanban Board'}</span>
      </div>
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative min-w-0 flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="text"
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              placeholder={isVi ? 'Tìm task, tags, assignee...' : 'Search task, tag, assignee...'}
              className="w-full pl-9 pr-3 py-1.5 bg-[#f1f3ff] border border-transparent focus:border-[#0052cc] focus:bg-white rounded-xl text-xs text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
            />
          </div>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="w-full shrink-0 bg-[#f1f3ff] text-[#434654] text-xs font-semibold rounded-xl px-2.5 py-1.5 border border-transparent focus:border-[#0052cc] focus:outline-none cursor-pointer sm:w-40"
          >
            <option value="all">{isVi ? 'Tất cả ưu tiên' : 'All Priorities'}</option>
            <option value="highest">Highest</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            onClick={() => setFilterMyIssues(!filterMyIssues)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${filterMyIssues ? 'bg-[#0052cc] text-white shadow-2xs' : 'bg-[#e9edff] text-[#003d9b] hover:bg-[#d4e0f8]'}`}
          >
            <Filter className="w-3 h-3" />
            <span>{isVi ? 'Task của tôi' : 'My Issues'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center -space-x-2">
            {teamMembers.slice(0, 4).map((member, i) => (
              <div 
                key={i} 
                className="w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs cursor-pointer hover:scale-110 transition-transform bg-[#0052cc] text-white flex items-center justify-center text-xs font-bold"
                title={member.name}
              >
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{member.initials || member.name.slice(0, 1)}</span>
                )}
              </div>
            ))}
          </div>

          <button
            onClick={() => onOpenCreateModal('todo')}
            className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-bold text-xs py-2 px-3.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{isVi ? 'Tạo công việc' : 'Create Task'}</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 min-h-[640px]">
        {columns.map((col) => {
          const colIssues = filteredIssues.filter((i) => i.status === col.id);

          return (
            <div
              key={col.id}
              className="bg-[#f1f3ff]/70 rounded-2xl p-3.5 border border-[#c3c6d6]/60 flex flex-col transition-all shadow-xs"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedIssueId) {
                  onUpdateIssueStatus(draggedIssueId, col.id);
                  setDraggedIssueId(null);
                }
              }}
            >
              <div className="flex items-center justify-between pb-3 px-1 border-b border-[#c3c6d6]/40 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black tracking-wider text-[#051a3e]">
                    {isVi ? col.titleVi : col.titleEn}
                  </span>
                  <span className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shadow-2xs ${col.bgBadge}`}>
                    {colIssues.length}
                  </span>
                </div>
                <button
                  onClick={() => onOpenCreateModal(col.id)}
                  className="p-1 rounded-lg text-[#535f73] hover:text-[#003d9b] hover:bg-white transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)] pr-0.5">
                {colIssues.map((issue) => (
                  <TaskCard
                    key={issue.id}
                    issue={issue}
                    onClick={() => onSelectIssue(issue)}
                    onUpdateStatus={(st) => onUpdateIssueStatus(issue.id, st)}
                    onDragStart={() => setDraggedIssueId(issue.id)}
                  />
                ))}

                {quickAddColumn === col.id ? (
                  <div className="bg-white p-3 rounded-xl border border-[#0052cc] shadow-md space-y-2">
                    <input
                      type="text"
                      autoFocus
                      value={quickAddText}
                      onChange={(e) => setQuickAddText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleQuickAddSubmit(col.id);
                        if (e.key === 'Escape') setQuickAddColumn(null);
                      }}
                      placeholder={isVi ? 'Tiêu đề công việc cần làm...' : 'What needs to be done?'}
                      className="w-full text-xs text-[#051a3e] border border-[#c3c6d6]/80 rounded-lg p-2 focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickAddColumn(null)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#535f73] hover:bg-slate-100 rounded-lg"
                      >
                        {isVi ? 'Hủy' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAddSubmit(col.id)}
                        className="px-3 py-1 text-[11px] font-bold bg-[#0052cc] text-white rounded-lg"
                      >
                        {isVi ? 'Thêm' : 'Add'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setQuickAddText('');
                      setQuickAddColumn(col.id);
                    }}
                    className="w-full py-2 px-3 border border-dashed border-[#c3c6d6] hover:border-[#0052cc] hover:bg-white text-[#535f73] hover:text-[#0052cc] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Thêm nhanh' : 'Quick Add'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

