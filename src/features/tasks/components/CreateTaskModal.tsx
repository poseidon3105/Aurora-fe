import React, { useEffect, useState } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { Checklist, Issue, IssueCategory, IssuePriority, IssueStatus, Language, Project, User } from '../../../shared/types';

interface CreateTaskModalProps {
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
  onSelectProject?: (project: Project) => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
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
  onSelectProject,
}) => {
  const isVi = language === 'vi';
  const mustStartInTodo = defaultStatus !== 'todo';
  const [selectedProjectId, setSelectedProjectId] = useState<string | number>(activeProject?.id || projects[0]?.id || 1);
  const [selectedChecklistId, setSelectedChecklistId] = useState<number | null>(checklists[0]?.id || null);
  const [issueType, setIssueType] = useState<IssueCategory>('task');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState<User>(currentUser);
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setSelectedProjectId(activeProject?.id || projects[0]?.id || '');
    setSelectedChecklistId(checklists[0]?.id || null);
    setSelectedAssignee(currentUser);
    setErrorMsg('');
  }, [isOpen, activeProject?.id]);

  useEffect(() => {
    if (!isOpen || !isSelectedProjectReady) return;
    if (!checklists.some((checklist) => checklist.id === selectedChecklistId)) {
      setSelectedChecklistId(checklists[0]?.id || null);
    }
  }, [isOpen, checklists, selectedChecklistId]);


  const isSelectedProjectReady = String(activeProject?.id) === String(selectedProjectId);
  const availableChecklists = isSelectedProjectReady ? checklists : [];
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) {
      setErrorMsg(isVi ? 'Vui lòng nhập tiêu đề công việc' : 'Please enter title');
      return;
    }
    if (!isSelectedProjectReady) {
      setErrorMsg(isVi ? 'Đang tải dữ liệu dự án đã chọn. Vui lòng chờ một chút.' : 'Loading the selected project. Please wait a moment.');
      return;
    }
    if (!selectedChecklistId) {
      setErrorMsg(isVi ? 'Hãy tạo hoặc chọn một danh sách kiểm tra của dự án này trước.' : 'Create or select a checklist for this project first.');
      return;
    }

    const currentProj = projects.find(p => String(p.id) === String(selectedProjectId)) || activeProject || projects[0];
    const randomNum = Math.floor(100 + Math.random() * 900);

    const newIssue: Partial<Issue> = {
      id: `${currentProj?.code || 'PROJ'}-${randomNum}`,
      title: summary.trim(),
      description: description.trim() || 'No description.',
      status: 'todo',
      priority,
      type: issueType,
      assignee: selectedAssignee,
      reporter: currentUser,
      storyPoints: priority === 'highest' ? 8 : priority === 'high' ? 5 : 3,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#c3c6d6]/60 w-full max-w-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
          <h2 className="text-base font-bold text-[#051a3e]">{isVi ? 'Tạo công việc mới' : 'Create New Issue'}</h2>
          <button onClick={onClose} className="p-1 rounded-lg text-[#535f73] hover:text-[#051a3e]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {mustStartInTodo && (
            <div role="status" className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{isVi ? 'Công việc mới luôn bắt đầu ở Cần làm. Hãy tạo xong rồi chuyển sang Đang thực hiện.' : 'New tasks always start in To do. Create it first, then move it to In progress.'}</span>
            </div>
          )}
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Dự án' : 'Project'}</label>
              <select
                value={selectedProjectId}
                onChange={(event) => {
                  const nextProject = projects.find((project) => String(project.id) === event.target.value);
                  if (!nextProject) return;
                  setSelectedProjectId(nextProject.id);
                  setSelectedChecklistId(null);
                  setErrorMsg('');
                  onSelectProject?.(nextProject);
                }}
                className="w-full cursor-pointer rounded-xl border border-[#c3c6d6]/60 bg-[#f1f3ff] p-2.5 text-xs font-bold text-[#051a3e]"
              >
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name} ({project.code})</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Checklist / Milestone' : 'Milestone'}</label>
              <select
                value={selectedChecklistId || ''} disabled={!isSelectedProjectReady}
                onChange={(e) => setSelectedChecklistId(e.target.value ? Number(e.target.value) : null)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]"
              >
                <option value="">{isVi ? 'Mặc định' : 'Default'}</option>
                {availableChecklists.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Tiêu đề *' : 'Summary *'}</label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={isVi ? 'Mô tả ngắn về việc cần làm...' : 'Issue title...'}
              className="w-full text-xs sm:text-sm bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Mô tả chi tiết' : 'Description'}</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs bg-white border border-[#c3c6d6]/80 rounded-xl p-3 min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Người thực hiện' : 'Assignee'}</label>
              <select
                value={String(selectedAssignee?.id || '')}
                onChange={(e) => {
                  const found = teamMembers.find((m) => String(m.id) === e.target.value);
                  if (found) setSelectedAssignee(found);
                }}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]"
              >
                {teamMembers.map((m) => (
                  <option key={String(m.id)} value={String(m.id)}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Độ ưu tiên' : 'Priority'}</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
                className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]"
              >
                <option value="highest">Highest</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#434654] mb-1.5">{isVi ? 'Hạn hoàn thành' : 'Due date'}</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full text-xs font-bold bg-[#f1f3ff] border border-[#c3c6d6]/60 rounded-xl p-2.5 text-[#051a3e]" />
            </div>
          </div>

          <div className="pt-4 border-t border-[#c3c6d6]/60 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold text-[#434654] hover:bg-slate-100 rounded-xl cursor-pointer">
              {isVi ? 'Hủy' : 'Cancel'}
            </button>
            <button type="submit" className="px-5 py-2 text-xs font-bold bg-[#003d9b] hover:bg-[#0052cc] text-white rounded-xl flex items-center gap-1.5 cursor-pointer">
              <Check className="w-4 h-4" />
              <span>{isVi ? 'Tạo công việc' : 'Create Issue'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
