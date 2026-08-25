import React, { useState } from 'react';
import { 
  X, 
  Bold, 
  Italic, 
  Link as LinkIcon, 
  List, 
  ListOrdered, 
  UploadCloud, 
  Check, 
  File, 
  Trash2,
  AlertCircle,
  Layers
} from 'lucide-react';
import { Checklist, Issue, IssueCategory, IssuePriority, IssueStatus, Language, Project, User } from '../types';

interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateIssue: (newIssue: Partial<Issue>) => void;
  projects: Project[];
  checklists?: Checklist[];
  teamMembers: User[];
  currentUser: User;
  language: Language;
  defaultStatus?: IssueStatus;
  activeProject?: Project;
}

export const CreateIssueModal: React.FC<CreateIssueModalProps> = ({
  isOpen,
  onClose,
  onCreateIssue,
  projects,
  checklists = [],
  teamMembers,
  currentUser,
  language,
  defaultStatus = 'todo',
  activeProject,
}) => {
  const isVi = language === 'vi';

  const [selectedProjectId, setSelectedProjectId] = useState<string | number>(activeProject?.id || projects[0]?.id || 1);
  const [selectedChecklistId, setSelectedChecklistId] = useState<number | null>(checklists[0]?.id || null);
  const [issueType, setIssueType] = useState<IssueCategory>('task');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState<User>(currentUser);
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [labels, setLabels] = useState<string[]>(['Feature']);
  const [labelInput, setLabelInput] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAddLabel = () => {
    if (!labelInput.trim()) return;
    const tag = labelInput.trim();
    if (!labels.includes(tag)) {
      setLabels([...labels, tag]);
    }
    setLabelInput('');
  };

  const handleRemoveLabel = (tag: string) => {
    setLabels(labels.filter((l) => l !== tag));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      setErrorMsg(isVi ? 'Vui lòng nhập tiêu đề công việc (Summary)' : 'Please provide an issue summary');
      return;
    }

    const currentProj = projects.find(p => String(p.id) === String(selectedProjectId)) || activeProject || projects[0];

    const randomNum = Math.floor(100 + Math.random() * 900);
    const newIssue: Partial<Issue> = {
      id: `${currentProj?.code || 'PROJ'}-${randomNum}`,
      title: summary.trim(),
      description: description.trim() || (isVi ? 'Không có mô tả chi tiết.' : 'No detailed description.'),
      status: defaultStatus as IssueStatus,
      priority,
      type: issueType,
      tag: labels[0] || 'Task',
      assignee: selectedAssignee,
      reporter: currentUser,
      storyPoints: priority === 'highest' ? 8 : priority === 'high' ? 5 : 3,
      labels,
      dueDate: dueDate || undefined,
      checklistId: selectedChecklistId || undefined,
      projectId: typeof currentProj?.id === 'number' ? currentProj.id : undefined,
      project: currentProj?.name || 'Project',
      createdAt: isVi ? 'Vừa xong' : 'Just now',
      updatedAt: isVi ? 'Vừa xong' : 'Just now',
      comments: [],
    };

    onCreateIssue(newIssue);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
          <h2 className="text-base font-bold text-[#051a3e] tracking-tight">
            {isVi ? 'Tạo công việc mới (Create Issue)' : 'Create New Issue'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#535f73] hover:text-[#051a3e] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(85vh-120px)] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Project & Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Dự án' : 'Project'}
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Danh sách kiểm tra (Milestone)' : 'Checklist / Milestone'}
              </label>
              <select
                value={selectedChecklistId || ''}
                onChange={(e) => setSelectedChecklistId(e.target.value ? Number(e.target.value) : null)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none"
              >
                <option value="">{isVi ? 'Không chọn (Mặc định)' : 'Default Checklist'}</option>
                {checklists.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Tóm tắt tiêu đề *' : 'Summary *'}
            </label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder={isVi ? 'Mô tả ngắn gọn về công việc cần làm...' : 'Briefly describe the issue...'}
              className="w-full text-xs sm:text-sm bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none transition-all font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
              {isVi ? 'Mô tả chi tiết' : 'Description'}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isVi ? 'Thêm tiêu chí nghiệm thu hoặc thông số kỹ thuật...' : 'Add acceptance criteria, steps to reproduce or details...'}
              className="w-full text-xs bg-white border border-[#c3c6d6]/80 rounded-xl p-3 focus:border-[#0052cc] focus:ring-2 focus:ring-blue-100 focus:outline-none min-h-[90px] resize-y"
            />
          </div>

          {/* Assignee & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#434654]">
                  {isVi ? 'Người thực hiện' : 'Assignee'}
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedAssignee(currentUser)}
                  className="text-[11px] font-bold text-[#0052cc] hover:underline cursor-pointer"
                >
                  {isVi ? 'Gán cho tôi' : 'Assign to me'}
                </button>
              </div>

              <select
                value={selectedAssignee?.email || ''}
                onChange={(e) => {
                  const found = teamMembers.find((m) => m.email === e.target.value);
                  if (found) setSelectedAssignee(found);
                }}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none cursor-pointer"
              >
                {teamMembers.map((member) => (
                  <option key={member.email} value={member.email}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Độ ưu tiên' : 'Priority'}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none cursor-pointer capitalize"
              >
                <option value="highest">🔴 Highest</option>
                <option value="high">🟠 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">⚪ Low</option>
                <option value="lowest">🟢 Lowest</option>
              </select>
            </div>
          </div>

          {/* Due Date & Labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Hạn hoàn thành' : 'Due Date'}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">
                {isVi ? 'Loại công việc' : 'Issue Type'}
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as IssueCategory)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e] focus:bg-white focus:border-[#0052cc] focus:outline-none capitalize"
              >
                <option value="task">Task (Công việc)</option>
                <option value="bug">Bug (Lỗi)</option>
                <option value="story">Story (Tính năng)</option>
                <option value="epic">Epic (Mục tiêu lớn)</option>
              </select>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-[#c3c6d6]/60 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#434654] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              {isVi ? 'Hủy' : 'Cancel'}
            </button>

            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>{isVi ? 'Tạo công việc' : 'Create Issue'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
