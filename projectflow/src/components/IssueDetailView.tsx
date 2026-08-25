import React, { useState } from 'react';
import { 
  ChevronRight, 
  Paperclip, 
  Link2, 
  ArrowUp, 
  ArrowDown, 
  Equal, 
  Check, 
  Plus, 
  MessageSquare, 
  History as HistoryIcon,
  ChevronLeft,
  Copy,
  Trash2,
  Download,
  Calendar,
  Layers,
  Upload,
  CheckCircle2,
  Tag as TagIcon
} from 'lucide-react';
import { Issue, IssueStatus, IssuePriority, Language, ScreenType, User, Tag, Comment } from '../types';

interface IssueDetailViewProps {
  issue: Issue;
  onUpdateIssue: (updated: Issue) => void;
  onNavigate: (screen: ScreenType) => void;
  language: Language;
  currentUser: User;
  teamMembers: User[];
  projectTags?: Tag[];
  onCreateTag?: (name: string, color: string) => Promise<void>;
  onAssignTag?: (taskId: number, tagId: number) => Promise<void>;
  onRemoveTag?: (taskId: number, tagId: number) => Promise<void>;
  onUploadAttachment?: (taskId: number, file: File) => Promise<void>;
  onDeleteAttachment?: (attachmentId: number) => Promise<void>;
  onDeleteTask?: (taskId: number) => void;
}

export const IssueDetailView: React.FC<IssueDetailViewProps> = ({
  issue,
  onUpdateIssue,
  onNavigate,
  language,
  currentUser,
  teamMembers,
  projectTags = [],
  onCreateTag,
  onAssignTag,
  onRemoveTag,
  onUploadAttachment,
  onDeleteAttachment,
  onDeleteTask,
}) => {
  const [activeTab, setActiveTab] = useState<'comments' | 'attachments' | 'history'>('comments');
  const [commentText, setCommentText] = useState('');
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(issue.title);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editedDesc, setEditedDesc] = useState(issue.description);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#0052cc');
  const [isAddingTag, setIsAddingTag] = useState(false);

  const isVi = language === 'vi';

  const handleSaveTitle = () => {
    if (!editedTitle.trim()) return;
    onUpdateIssue({ ...issue, title: editedTitle.trim() });
    setIsEditingTitle(false);
  };

  const handleSaveDesc = () => {
    onUpdateIssue({ ...issue, description: editedDesc.trim() });
    setIsEditingDesc(false);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    const newComment: Comment = {
      id: `c-${Date.now()}`,
      author: currentUser,
      content: commentText.trim(),
      createdAt: isVi ? 'Vừa xong' : 'Just now',
    };
    onUpdateIssue({
      ...issue,
      comments: [newComment, ...(issue.comments || [])],
    });
    setCommentText('');
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadAttachment && issue.numericId) {
      await onUploadAttachment(issue.numericId, file);
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-6xl mx-auto">
      {/* Top Breadcrumbs & Back */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
          <button
            onClick={() => onNavigate('dashboard')}
            className="hover:text-[#003d9b] transition-colors cursor-pointer"
          >
            {isVi ? 'Dự án' : 'Projects'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
          <button
            onClick={() => onNavigate('kanban')}
            className="hover:text-[#003d9b] transition-colors cursor-pointer"
          >
            {issue.project || 'Project'}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
          <span className="text-[#0052cc] font-mono font-bold">{issue.id}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('kanban')}
            className="flex items-center gap-1.5 text-xs font-bold text-[#0052cc] bg-[#e9edff] hover:bg-[#d4e0f8] px-3 py-1.5 rounded-xl transition-colors cursor-pointer shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isVi ? 'Quay lại Kanban' : 'Back to Kanban'}</span>
          </button>

          {onDeleteTask && issue.numericId && (
            <button
              onClick={() => {
                if (window.confirm(isVi ? 'Bạn có chắc muốn xóa công việc này?' : 'Delete this task?')) {
                  onDeleteTask(issue.numericId!);
                  onNavigate('kanban');
                }
              }}
              className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              title={isVi ? 'Xóa công việc' : 'Delete task'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-[#c3c6d6]/60 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Title Header */}
        <div>
          {isEditingTitle ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="flex-1 text-xl font-bold text-[#051a3e] border border-[#0052cc] rounded-xl p-2 focus:outline-none"
              />
              <button
                onClick={handleSaveTitle}
                className="px-3 py-2 bg-[#0052cc] text-white text-xs font-bold rounded-xl"
              >
                {isVi ? 'Lưu' : 'Save'}
              </button>
              <button
                onClick={() => setIsEditingTitle(false)}
                className="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
              >
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
            </div>
          ) : (
            <h1 
              onClick={() => setIsEditingTitle(true)}
              className="text-2xl font-black text-[#051a3e] tracking-tight hover:text-[#0052cc] cursor-pointer"
              title={isVi ? 'Nhấp để sửa tiêu đề' : 'Click to edit title'}
            >
              {issue.title}
            </h1>
          )}
        </div>

        {/* 2-Column Split: Content & Details Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 border-t border-slate-100">
          {/* Left Column (2/3 width): Description, Comments, Attachments */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#737685]">
                  {isVi ? 'Mô tả chi tiết' : 'Description'}
                </h3>
                {!isEditingDesc && (
                  <button
                    onClick={() => setIsEditingDesc(true)}
                    className="text-xs font-semibold text-[#0052cc] hover:underline cursor-pointer"
                  >
                    {isVi ? 'Chỉnh sửa' : 'Edit'}
                  </button>
                )}
              </div>

              {isEditingDesc ? (
                <div className="space-y-2">
                  <textarea
                    value={editedDesc}
                    onChange={(e) => setEditedDesc(e.target.value)}
                    className="w-full text-xs text-[#051a3e] p-3 border border-[#0052cc] rounded-xl focus:outline-none min-h-[120px]"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveDesc}
                      className="px-3 py-1.5 bg-[#0052cc] text-white text-xs font-bold rounded-xl"
                    >
                      {isVi ? 'Lưu mô tả' : 'Save'}
                    </button>
                    <button
                      onClick={() => setIsEditingDesc(false)}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      {isVi ? 'Hủy' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs sm:text-sm text-[#051a3e] leading-relaxed whitespace-pre-line bg-[#faf9ff] p-4 rounded-2xl border border-[#c3c6d6]/40">
                  {issue.description || (isVi ? 'Chưa có mô tả chi tiết.' : 'No description provided.')}
                </div>
              )}
            </div>

            {/* Tabs for Activity / Comments / Attachments */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'comments' ? 'bg-[#0052cc] text-white shadow-xs' : 'text-[#535f73] hover:bg-[#f1f3ff]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Bình luận' : 'Comments'} ({issue.comments?.length || 0})</span>
                </button>

                <button
                  onClick={() => setActiveTab('attachments')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'attachments' ? 'bg-[#0052cc] text-white shadow-xs' : 'text-[#535f73] hover:bg-[#f1f3ff]'
                  }`}
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Tệp đính kèm' : 'Attachments'} ({issue.attachments?.length || 0})</span>
                </button>
              </div>

              {/* Comments Tab */}
              {activeTab === 'comments' && (
                <div className="space-y-4">
                  {/* New Comment Box */}
                  <div className="border border-[#c3c6d6]/80 rounded-2xl p-3 bg-[#faf9ff] focus-within:border-[#0052cc] focus-within:bg-white transition-all shadow-2xs space-y-2">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={isVi ? 'Viết bình luận hoặc @nhắc thành viên...' : 'Write a comment or @mention...'}
                      className="w-full text-xs text-[#051a3e] focus:outline-none min-h-[70px] bg-transparent resize-y"
                    />
                    <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                      <span className="text-[10px] text-[#737685]">
                        {isVi ? 'Hỗ trợ @mention để gửi thông báo' : 'Supports @mentions'}
                      </span>
                      <button
                        onClick={handleAddComment}
                        disabled={!commentText.trim()}
                        className="px-4 py-1.5 bg-[#003d9b] hover:bg-[#0052cc] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isVi ? 'Gửi bình luận' : 'Post Comment'}
                      </button>
                    </div>
                  </div>

                  {/* Comments Stream */}
                  <div className="space-y-3">
                    {(!issue.comments || issue.comments.length === 0) ? (
                      <p className="text-xs text-[#737685] italic py-2">
                        {isVi ? 'Chưa có bình luận nào.' : 'No comments yet.'}
                      </p>
                    ) : (
                      issue.comments.map((c) => (
                        <div key={c.id} className="p-3.5 bg-[#faf9ff] rounded-2xl border border-[#c3c6d6]/50 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px]">
                                {(c.author?.name || 'U').slice(0, 1)}
                              </div>
                              <span className="font-bold text-xs text-[#051a3e]">{c.author?.name}</span>
                            </div>
                            <span className="text-[10px] text-[#737685]">{c.createdAt}</span>
                          </div>
                          <p className="text-xs text-[#434654] pl-8 leading-relaxed whitespace-pre-line">{c.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Attachments Tab */}
              {activeTab === 'attachments' && (
                <div className="space-y-4">
                  <label className="border-2 border-dashed border-[#c3c6d6] hover:border-[#0052cc] rounded-2xl p-5 flex flex-col items-center justify-center gap-2 text-center cursor-pointer bg-[#faf9ff] hover:bg-[#f1f3ff] transition-all">
                    <Upload className="w-6 h-6 text-[#0052cc]" />
                    <span className="text-xs font-bold text-[#051a3e]">
                      {isVi ? 'Tải tệp lên hệ thống lưu trữ Azure Blob' : 'Upload attachment to Azure Storage'}
                    </span>
                    <span className="text-[10px] text-[#737685]">Tối đa 20MB (PDF, DOCX, PNG, JPG)</span>
                    <input type="file" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <div className="space-y-2">
                    {(!issue.attachments || issue.attachments.length === 0) ? (
                      <p className="text-xs text-[#737685] italic">
                        {isVi ? 'Chưa có tệp đính kèm nào.' : 'No files attached.'}
                      </p>
                    ) : (
                      issue.attachments.map((att) => (
                        <div key={att.id} className="flex items-center justify-between p-3 bg-[#f1f3ff] rounded-xl border border-[#c3c6d6]/60 text-xs">
                          <div className="flex items-center gap-2">
                            <Paperclip className="w-4 h-4 text-[#0052cc]" />
                            <span className="font-bold text-[#051a3e]">{att.fileName || 'Attachment'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {att.downloadUrl && (
                              <a
                                href={att.downloadUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 text-[#0052cc] hover:bg-white rounded-lg"
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </a>
                            )}
                            {onDeleteAttachment && (
                              <button
                                onClick={() => onDeleteAttachment(att.id)}
                                className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-lg cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (1/3 width): Metadata Inspector Sidebar */}
          <div className="space-y-5 bg-[#faf9ff] p-5 rounded-2xl border border-[#c3c6d6]/60">
            {/* Status */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">
                {isVi ? 'Trạng thái' : 'Status'}
              </label>
              <select
                value={issue.status}
                onChange={(e) => onUpdateIssue({ ...issue, status: e.target.value as IssueStatus })}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:outline-none cursor-pointer"
              >
                <option value="todo">TO DO</option>
                <option value="in-progress">IN PROGRESS</option>
                <option value="review">IN REVIEW</option>
                <option value="done">DONE</option>
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">
                {isVi ? 'Độ ưu tiên' : 'Priority'}
              </label>
              <select
                value={issue.priority}
                onChange={(e) => onUpdateIssue({ ...issue, priority: e.target.value as IssuePriority })}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:outline-none cursor-pointer capitalize"
              >
                <option value="highest">🔴 Highest</option>
                <option value="high">🟠 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">⚪ Low</option>
                <option value="lowest">🟢 Lowest</option>
              </select>
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">
                {isVi ? 'Người thực hiện' : 'Assignee'}
              </label>
              <select
                value={issue.assignee?.email || ''}
                onChange={(e) => {
                  const selected = teamMembers.find(m => m.email === e.target.value);
                  if (selected) onUpdateIssue({ ...issue, assignee: selected });
                }}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e] focus:border-[#0052cc] focus:outline-none cursor-pointer"
              >
                {teamMembers.map((m) => (
                  <option key={m.email} value={m.email}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">
                {isVi ? 'Hạn hoàn thành' : 'Due Date'}
              </label>
              <input
                type="date"
                value={issue.dueDate ? issue.dueDate.split('T')[0] : ''}
                onChange={(e) => onUpdateIssue({ ...issue, dueDate: e.target.value || null })}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2 text-[#051a3e] focus:border-[#0052cc] focus:outline-none"
              />
            </div>

            {/* Tags / Labels */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#737685]">
                  {isVi ? 'Thẻ Tags' : 'Tags'}
                </label>
                <button
                  onClick={() => setIsAddingTag(!isAddingTag)}
                  className="text-[11px] font-bold text-[#0052cc] hover:underline cursor-pointer"
                >
                  + {isVi ? 'Tạo Tag' : 'New'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 p-2 bg-white rounded-xl border border-[#c3c6d6]/80 min-h-[40px]">
                {issue.tags && issue.tags.length > 0 ? (
                  issue.tags.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-white shadow-2xs"
                      style={{ backgroundColor: t.color || '#0052cc' }}
                    >
                      <span>{t.name}</span>
                      {onRemoveTag && issue.numericId && (
                        <button
                          onClick={() => onRemoveTag(issue.numericId!, t.id)}
                          className="hover:opacity-75 cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] text-[#737685]">{isVi ? 'Chưa có tag' : 'No tags'}</span>
                )}
              </div>

              {/* Tag creation mini box */}
              {isAddingTag && onCreateTag && (
                <div className="mt-2 p-2.5 bg-white rounded-xl border border-[#0052cc] space-y-2 text-xs">
                  <input
                    type="text"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    placeholder="Tên tag (e.g. Backend)"
                    className="w-full p-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newTagColor}
                      onChange={(e) => setNewTagColor(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border-0"
                    />
                    <button
                      onClick={async () => {
                        if (!newTagName.trim()) return;
                        await onCreateTag(newTagName.trim(), newTagColor);
                        setNewTagName('');
                        setIsAddingTag(false);
                      }}
                      className="px-3 py-1 bg-[#0052cc] text-white font-bold rounded-lg text-[11px]"
                    >
                      {isVi ? 'Tạo' : 'Add'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Share Link */}
            <div className="pt-2 border-t border-slate-200">
              <button
                onClick={handleCopyLink}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-white hover:bg-[#e9edff] text-[#0052cc] font-bold text-xs rounded-xl border border-[#c3c6d6]/60 transition-colors cursor-pointer"
              >
                <Link2 className="w-4 h-4" />
                <span>{copiedNotification ? (isVi ? 'Đã sao chép link!' : 'Copied!') : (isVi ? 'Sao chép liên kết' : 'Copy Link')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
