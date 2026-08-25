import React from 'react';
import { formatDate } from '../../../lib/utils';
import { ArrowUp, ArrowDown, Equal, MessageSquare, Paperclip, Calendar } from 'lucide-react';
import { Issue, IssuePriority, IssueStatus, Language } from '../../../shared/types';

interface TaskCardProps {
  issue: Issue;
  onClick: () => void;
  onUpdateStatus: (newStatus: IssueStatus) => void;
  onDragStart?: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  issue,
  onClick,
  onUpdateStatus,
  onDragStart,
}) => {
  const renderPriorityBadge = (priority: IssuePriority) => {
    switch (priority) {
      case 'highest':
        return (
          <span className="flex items-center text-[#ba1a1a] bg-red-50 border border-red-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
            <ArrowUp className="w-3 h-3 stroke-[3] mr-0.5" /> High+
          </span>
        );
      case 'high':
        return (
          <span className="flex items-center text-orange-600 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
            <ArrowUp className="w-3 h-3 mr-0.5" /> High
          </span>
        );
      case 'medium':
        return (
          <span className="flex items-center text-[#0052cc] bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
            <Equal className="w-3 h-3 stroke-[2.5] mr-0.5" /> Med
          </span>
        );
      case 'low':
      case 'lowest':
      default:
        return (
          <span className="flex items-center text-[#737685] bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-bold">
            <ArrowDown className="w-3 h-3 mr-0.5" /> Low
          </span>
        );
    }
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className="bg-white rounded-xl p-3.5 border border-[#c3c6d6]/60 shadow-xs hover:shadow-md hover:border-[#0052cc]/50 transition-all cursor-grab active:cursor-grabbing group space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-bold text-[#0052cc] group-hover:underline">
          {issue.id}
        </span>
        <div className="flex items-center gap-1.5">
          {renderPriorityBadge(issue.priority)}
        </div>
      </div>

      <h4 className="text-xs font-bold text-[#051a3e] leading-snug line-clamp-2 group-hover:text-[#003d9b] transition-colors">
        {issue.title}
      </h4>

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

      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#737685]">
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded-full overflow-hidden border border-[#c3c6d6] bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shadow-2xs"
            title={issue.assignee?.name || 'Unassigned'}
          >
            {issue.assignee?.avatar ? (
              <img src={issue.assignee.avatar} alt={issue.assignee.name} className="w-full h-full object-cover" />
            ) : (
              <span>{(issue.assignee?.name || 'U').slice(0, 1)}</span>
            )}
          </div>

          {issue.dueDate && (
            <div className="flex items-center gap-0.5 text-[#ba1a1a] text-[10px] font-semibold bg-red-50 px-1.5 py-0.2 rounded">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(issue.dueDate)}</span>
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

          <select
            value={issue.status}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onUpdateStatus(e.target.value as IssueStatus)}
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
  );
};
