import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  ChevronRight, 
  ArrowUp, 
  ArrowDown, 
  Equal, 
  Check, 
  Filter,
  CheckSquare,
  MessageSquare,
  Paperclip,
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';
import { Checklist, Issue, IssuePriority, IssueStatus, Language, Project, ScreenType, Tag, User } from '../types';

interface KanbanBoardViewProps {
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

export const KanbanBoardView: React.FC<KanbanBoardViewProps> = ({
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

  // Filter issues
  const filteredIssues = issues.filter((issue) => {
    // Checklist filter
    if (selectedChecklistId && issue.checklistId && issue.checklistId !== selectedChecklistId) {
      return false;
    }
    // Search query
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
    // My issues only
    if (filterMyIssues) {
      if (issue.assignee?.email !== currentUser.email && issue.assignee?.name !== currentUser.name) return false;
    }
    // Priority filter
    if (filterPriority !== 'all') {
      if (issue.priority !== filterPriority) return false;
    }
    return true;
  });

  // 4 Kanban Columns matching Aurora Backend TaskStatus
  const columns: { id: IssueStatus; titleVi: string; titleEn: string; color: string; bgBadge: string }[] = [
    { id: 'todo', titleVi: 'TO DO', titleEn: 'TO DO', color: 'border-slate-300 text-slate-700', bgBadge: 'bg-slate-200 text-slate-800' },
    { id: 'in-progress', titleVi: 'IN PROGRESS', titleEn: 'IN PROGRESS', color: 'border-blue-500 text-blue-700', bgBadge: 'bg-blue-100 text-blue-800' },
    { id: 'review', titleVi: 'IN REVIEW', titleEn: 'IN REVIEW', color: 'border-amber-500 text-amber-700', bgBadge: 'bg-amber-100 text-amber-800' },
    { id: 'done', titleVi: 'DONE', titleEn: 'DONE', color: 'border-emerald-500 text-emerald-700', bgBadge: 'bg-emerald-100 text-emerald-800' },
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

  const renderPriorityBadge = (priority: IssuePriority) => {
    switch (priority) {
      case 'highest':
        return (
          <span className="flex items-center text-[#ba1a1a] bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[10px] font-bold" title="Highest Priority">
            <ArrowUp className="w-3 h-3 stroke-[3] mr-0.5" /> High+
          </span>
        );
      case 'high':
        return (
          <span className="flex items-center text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded text-[10px] font-bold" title="High Priority">
            <ArrowUp className="w-3 h-3 mr-0.5" /> High
          </span>
        );
      case 'medium':
        return (
          <span className="flex items-center text-[#0052cc] bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[10px] font-bold" title="Medium Priority">
            <Equal className="w-3 h-3 stroke-[2.5] mr-0.5" /> Med
          </span>
        );
      case 'low':
      case 'lowest':
      default:
        return (
          <span className="flex items-center text-[#737685] bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-bold" title="Low Priority">
            <ArrowDown className="w-3 h-3 mr-0.5" /> Low
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center justify-between text-xs font-medium text-[#434654]">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onNavigate('dashboard')} 
            className="hover:text-[#003d9b] transition-colors cursor-pointer"
          >
            {isVi ? 'Dự án' : 'Projects'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
          <span className="text-[#051a3e] font-semibold">{activeProject?.name}</span>
          <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
          <span className="text-[#0052cc] font-bold">{isVi ? 'Bảng công việc Kanban' : 'Kanban Board'}</span>
        </div>

        {/* Milestone Switcher */}
        {checklists.length > 0 && (
          <div className="flex items-center gap-1 text-xs">
            <span className="text-[#737685] hidden sm:inline">{isVi ? 'Mục tiêu / Checklist:' : 'Milestone:'}</span>
            <select
              value={selectedChecklistId || ''}
              onChange={(e) => onSelectChecklist && onSelectChecklist(e.target.value ? Number(e.target.value) : null)}
              className="bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl px-2.5 py-1 text-xs font-bold text-[#051a3e] focus:outline-none focus:border-[#0052cc] cursor-pointer"
            >
              <option value="">{isVi ? 'Tất cả Checklists (All)' : 'All Checklists'}</option>
              {checklists.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.status})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Header Toolbar */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4 rounded-2xl border border-[#c3c6d6]/60 shadow-xs">
        {/* Left: Search & Filter Chips */}
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[200px] sm:min-w-[260px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#737685]" />
            <input
              type="text"
              value={boardSearch}
              onChange={(e) => setBoardSearch(e.target.value)}
              placeholder={isVi ? 'Tìm task, tags, assignee...' : 'Search task, tag, assignee...'}
              className="w-full pl-9 pr-3 py-1.5 bg-[#f1f3ff] border border-transparent focus:border-[#0052cc] focus:bg-white rounded-xl text-xs text-[#051a3e] placeholder-[#737685] focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setFilterMyIssues(!filterMyIssues)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                filterMyIssues
                  ? 'bg-[#0052cc] text-white shadow-2xs'
                  : 'bg-[#e9edff] text-[#003d9b] hover:bg-[#d4e0f8]'
              }`}
            >
              <Filter className="w-3 h-3" />
              <span>{isVi ? 'Task của tôi' : 'My Issues'}</span>
            </button>

            {/* Priority Filter */}
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="bg-[#f1f3ff] text-[#434654] hover:bg-[#e9edff] text-xs font-semibold rounded-xl px-2.5 py-1.5 border border-transparent focus:border-[#0052cc] focus:outline-none cursor-pointer"
            >
              <option value="all">{isVi ? 'Tất cả ưu tiên' : 'All Priorities'}</option>
              <option value="highest">Highest</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Right: Team Avatars & Create Task CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center -space-x-2">
            {teamMembers.slice(0, 4).map((member, i) => (
              <div 
                key={i} 
                className="w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-xs cursor-pointer hover:scale-110 transition-transform bg-[#0052cc] text-white flex items-center justify-center text-xs font-bold"
                title={member.name}
              >
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span>{member.initials || member.name.slice(0, 1)}</span>
                )}
              </div>
            ))}
            {teamMembers.length > 4 && (
              <div className="w-8 h-8 rounded-full bg-[#e9edff] text-[#003d9b] border-2 border-white flex items-center justify-center font-bold text-[11px] shadow-xs">
                +{teamMembers.length - 4}
              </div>
            )}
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

      {/* 4-Column Responsive Kanban Board Layout */}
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
              {/* Column Header */}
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
                  title={isVi ? 'Thêm công việc' : 'Add task'}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Task Cards Container */}
              <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)] pr-0.5">
                {colIssues.map((issue) => (
                  <div
                    key={issue.id}
                    draggable
                    onDragStart={() => setDraggedIssueId(issue.id)}
                    onClick={() => onSelectIssue(issue)}
                    className="bg-white rounded-xl p-3.5 border border-[#c3c6d6]/60 shadow-xs hover:shadow-md hover:border-[#0052cc]/50 transition-all cursor-grab active:cursor-grabbing group space-y-2.5"
                  >
                    {/* Top row: ID, Priority, and Type */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-[#0052cc] group-hover:underline">
                        {issue.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {renderPriorityBadge(issue.priority)}
                      </div>
                    </div>

                    {/* Task Title */}
                    <h4 className="text-xs font-bold text-[#051a3e] leading-snug line-clamp-2 group-hover:text-[#003d9b] transition-colors">
                      {issue.title}
                    </h4>

                    {/* Tags / Labels */}
                    {issue.tags && issue.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {issue.tags.map((t) => (
                          <span
                            key={t.id}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white shadow-2xs"
                            style={{ backgroundColor: t.color || '#0052cc' }}
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Bottom Metadata: Assignee, Due date, Counts, Quick Status Move */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#737685]">
                      <div className="flex items-center gap-2">
                        {/* Assignee Avatar */}
                        <div 
                          className="w-6 h-6 rounded-full overflow-hidden border border-[#c3c6d6] bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shadow-2xs"
                          title={issue.assignee?.name || 'Unassigned'}
                        >
                          {issue.assignee?.avatar ? (
                            <img src={issue.assignee.avatar} alt={issue.assignee.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <span>{(issue.assignee?.name || 'U').slice(0, 1)}</span>
                          )}
                        </div>

                        {issue.dueDate && (
                          <div className="flex items-center gap-0.5 text-[#ba1a1a] text-[10px] font-semibold bg-red-50 px-1.5 py-0.2 rounded">
                            <Calendar className="w-3 h-3" />
                            <span>{issue.dueDate.split('T')[0]}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {issue.comments && issue.comments.length > 0 && (
                          <span className="flex items-center gap-0.5 text-[#535f73] font-semibold">
                            <MessageSquare className="w-3 h-3" />
                            <span>{issue.comments.length}</span>
                          </span>
                        )}
                        {issue.attachments && issue.attachments.length > 0 && (
                          <span className="flex items-center gap-0.5 text-[#535f73] font-semibold">
                            <Paperclip className="w-3 h-3" />
                            <span>{issue.attachments.length}</span>
                          </span>
                        )}

                        {/* Quick Status Dropdown */}
                        <select
                          value={issue.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => onUpdateIssueStatus(issue.id, e.target.value as IssueStatus)}
                          className="text-[10px] font-bold bg-[#f1f3ff] hover:bg-[#e9edff] text-[#051a3e] border border-[#c3c6d6]/60 rounded-lg px-1.5 py-0.5 focus:outline-none cursor-pointer"
                        >
                          <option value="todo">TODO</option>
                          <option value="in-progress">IN_PROG</option>
                          <option value="review">REVIEW</option>
                          <option value="done">DONE</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Quick Add Task Input Box */}
                {quickAddColumn === col.id ? (
                  <div className="bg-white p-3 rounded-xl border border-[#0052cc] shadow-md space-y-2 animate-in fade-in">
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
                      className="w-full text-xs text-[#051a3e] border border-[#c3c6d6]/80 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-100"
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
                        className="px-3 py-1 text-[11px] font-bold bg-[#0052cc] text-white rounded-lg hover:bg-[#003d9b]"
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
