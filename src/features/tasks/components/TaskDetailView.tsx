import React, { useEffect, useState } from 'react';
import { ChevronRight, Paperclip, Link2, MessageSquare, ChevronLeft, Trash2, Download, Upload, Plus, X } from 'lucide-react';
import { Attachment, Issue, IssueStatus, IssuePriority, Language, ScreenType, User, Tag, Comment } from '../../../shared/types';
import { api } from '../../../shared/services/api';
import { formatDate } from '../../../lib/utils';

interface TaskDetailViewProps {
  issue: Issue;
  onUpdateIssue: (updated: Issue) => void;
  onUpdateIssueStatus: (issueId: string, status: IssueStatus) => void;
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
  canManageAttachments?: boolean;
  onDeleteTask?: (taskId: number) => void;
}

export const TaskDetailView: React.FC<TaskDetailViewProps> = ({
  issue,
  onUpdateIssue,
  onUpdateIssueStatus,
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
  canManageAttachments = false,
  onDeleteTask,
}) => {
  const [activeTab, setActiveTab] = useState<'comments' | 'attachments'>('comments');
  const [commentText, setCommentText] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(issue.title);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editedDesc, setEditedDesc] = useState(issue.description);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#0052cc');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [comments, setComments] = useState<Comment[]>(issue.comments || []);
  const [attachments, setAttachments] = useState<Attachment[]>(issue.attachments || []);
  const [commentLoading, setCommentLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [discussionError, setDiscussionError] = useState('');
  const [discussionSuccess, setDiscussionSuccess] = useState('');
  const [taskTags, setTaskTags] = useState<Tag[]>(issue.tags || []);
  const [tagLoading, setTagLoading] = useState(false);

  const isVi = language === 'vi';
const mentionMatch = commentText.match(/@([^\s@]*)$/);
  const mentionQuery = mentionMatch ? mentionMatch[1].toLocaleLowerCase() : null;
  const mentionCandidates = mentionQuery === null ? [] : teamMembers.filter((member) => member.name.toLocaleLowerCase().includes(mentionQuery));
  const insertMention = (member: User) => { setCommentText((current) => current.replace(/@([^\s@]*)$/, `@${member.name} `)); };

  const toDiscussionError = (error: any, fallback: string) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message) ? message[0] : message || fallback;
  };

  useEffect(() => {
    if (!issue.numericId) return;
    let isCurrent = true;
    const loadDiscussion = async () => {
      try {
        const [commentData, attachmentData] = await Promise.all([api.comments(issue.numericId!), api.attachments(issue.numericId!)]);
        if (!isCurrent) return;
        setComments((Array.isArray(commentData) ? commentData : []).map((comment: any) => ({
          id: comment.id,
          content: comment.content,
          author: { id: comment.user?.id, name: comment.user?.fullName || (isVi ? 'Thành viên dự án' : 'Project member'), email: '' },
          createdAt: comment.createdAt || '',
        })).sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()));
        setAttachments((Array.isArray(attachmentData) ? attachmentData : []).map((attachment: any) => ({
          id: attachment.id,
          taskId: issue.numericId!,
          fileName: attachment.fileName,
          fileUrl: attachment.fileUrl || '',
          createdAt: attachment.createdAt,
          uploadedBy: attachment.uploadedBy,
        })).sort((first, second) => new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime()));
      } catch (error: any) {
        if (isCurrent) setDiscussionError(toDiscussionError(error, isVi ? 'Không thể tải bình luận hoặc tệp đính kèm.' : 'Unable to load comments or attachments.'));
      }
    };
    loadDiscussion();
    return () => { isCurrent = false; };
  }, [issue.numericId, isVi]);

  useEffect(() => {
    if (!issue.numericId) return;
    let current = true;
    setTagLoading(true);
    api.taskTags(issue.numericId).then((tags) => { if (current) setTaskTags(Array.isArray(tags) ? tags : []); }).catch(() => { if (current) setTaskTags(issue.tags || []); }).finally(() => { if (current) setTagLoading(false); });
    return () => { current = false; };
  }, [issue.numericId]);

  const assignTaskTag = async (tagId: number) => {
    if (!issue.numericId || taskTags.some((tag) => tag.id === tagId)) return;
    const tag = projectTags.find((item) => item.id === tagId);
    if (!tag) return;
    try { if (onAssignTag) await onAssignTag(issue.numericId, tagId); else await api.assignTagToTask(issue.numericId, tagId); setTaskTags((previous) => [...previous, tag]); }
    catch (error: any) { setDiscussionError(toDiscussionError(error, isVi ? 'Không thể gán nhãn.' : 'Unable to assign tag.')); }
  };
  const removeTaskTag = async (tagId: number) => {
    if (!issue.numericId) return;
    try { if (onRemoveTag) await onRemoveTag(issue.numericId, tagId); else await api.removeTagFromTask(issue.numericId, tagId); setTaskTags((previous) => previous.filter((tag) => tag.id !== tagId)); }
    catch (error: any) { setDiscussionError(toDiscussionError(error, isVi ? 'Không thể gỡ nhãn.' : 'Unable to remove tag.')); }
  };
  const createProjectTag = async () => {
    const name = newTagName.trim();
    if (!name || !onCreateTag) return;
    try { await onCreateTag(name, newTagColor); setNewTagName(''); setIsAddingTag(false); }
    catch (error: any) { setDiscussionError(toDiscussionError(error, isVi ? 'Không thể tạo nhãn.' : 'Unable to create tag.')); }
  };
  const handleSaveTitle = () => {
    if (!editedTitle.trim()) return;
    onUpdateIssue({ ...issue, title: editedTitle.trim() });
    setIsEditingTitle(false);
  };

  const handleSaveDesc = () => {
    onUpdateIssue({ ...issue, description: editedDesc.trim() });
    setIsEditingDesc(false);
  };

  const handleAddComment = async () => {
    const content = commentText.trim();
    if (!content || !issue.numericId) return;
    setCommentLoading(true);
    setDiscussionError('');
    setDiscussionSuccess('');
    try {
      const created = await api.createComment(issue.numericId, content);
      setComments((previous) => [{
        id: created.id,
        content: created.content || content,
        author: currentUser,
        createdAt: new Date().toISOString(),
      }, ...previous]);
      const freshComments = await api.comments(issue.numericId);
      if (Array.isArray(freshComments)) {
        setComments(freshComments.map((comment: any) => ({
          id: comment.id,
          content: comment.content,
          author: { id: comment.user?.id, name: comment.user?.fullName || currentUser.name, email: comment.user?.email || '' },
          createdAt: comment.createdAt || '',
        })).sort((first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()));
      }
      setCommentText('');
      setDiscussionSuccess(isVi ? 'Đã gửi bình luận.' : 'Comment posted.');
    } catch (error: any) {
      setDiscussionError(toDiscussionError(error, isVi ? 'Không thể gửi bình luận.' : 'Unable to post comment.'));
    } finally {
      setCommentLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !issue.numericId) return;
    setUploading(true);
    setDiscussionError('');
    setDiscussionSuccess('');
    try {
      const uploaded = await api.uploadAttachment(issue.numericId, file);
      setAttachments((previous) => [{ id: uploaded.id, taskId: issue.numericId!, fileName: uploaded.fileName || file.name, fileUrl: uploaded.fileUrl || '', createdAt: new Date().toISOString(), uploadedBy: { id: Number(currentUser.id), fullName: currentUser.name } }, ...previous]);
      const freshAttachments = await api.attachments(issue.numericId);
      if (Array.isArray(freshAttachments)) {
        setAttachments(freshAttachments.map((attachment: any) => ({
          id: attachment.id,
          taskId: issue.numericId!,
          fileName: attachment.fileName,
          fileUrl: attachment.fileUrl || '',
          createdAt: attachment.createdAt,
          uploadedBy: attachment.uploadedBy,
        })).sort((first, second) => new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime()));
      }
      setDiscussionSuccess(isVi ? 'Đã tải lên tệp đính kèm.' : 'Attachment uploaded.');
    } catch (error: any) {
      setDiscussionError(toDiscussionError(error, isVi ? 'Không thể tải tệp đính kèm.' : 'Unable to upload the attachment.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadAttachment = async (attachment: Attachment) => {
    try {
      const response = await api.downloadAttachment(attachment.id);
      const url = response.fileUrl || response.downloadUrl || attachment.fileUrl;
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    } catch (error: any) {
      setDiscussionError(toDiscussionError(error, isVi ? 'Không thể tải tệp xuống.' : 'Unable to download the attachment.'));
    }
  };

  const handleDeleteStoredAttachment = async (attachmentId: number) => {
    try {
      await api.deleteAttachment(attachmentId);
      setAttachments((previous) => previous.filter((attachment) => attachment.id !== attachmentId));
      setDiscussionSuccess(isVi ? 'Đã xóa tệp đính kèm.' : 'Attachment deleted.');
    } catch (error: any) {
      setDiscussionError(toDiscussionError(error, isVi ? 'Không thể xóa tệp đính kèm.' : 'Unable to delete the attachment.'));
    }
  };

  return (
    <div className="space-y-6 pb-24 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex h-5 items-center gap-2 text-xs font-medium leading-none text-[#434654]">
          <button onClick={() => onNavigate('dashboard')} className="flex h-5 items-center hover:text-[#003d9b] transition-colors cursor-pointer">
            {isVi ? 'Dự án' : 'Projects'}
          </button>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#737685]" />
          <button onClick={() => onNavigate('checklists')} className="flex h-5 items-center hover:text-[#003d9b] transition-colors cursor-pointer">
            {issue.project || 'Project'}
          </button>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#737685]" />
          <span className="flex h-5 items-center text-[#0052cc] font-mono font-bold">{issue.id}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('kanban')}
            className="flex items-center gap-1.5 text-xs font-bold text-[#0052cc] bg-[#e9edff] hover:bg-[#d4e0f8] px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isVi ? 'Quay lại Kanban' : 'Back to Kanban'}</span>
          </button>

          {onDeleteTask && issue.numericId && (
            <button
              onClick={() => {
                if (window.confirm('Delete this task?')) {
                  onDeleteTask(issue.numericId!);
                  onNavigate('kanban');
                }
              }}
              className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#c3c6d6]/60 shadow-xs p-6 sm:p-8 space-y-6">
        <div>
          {isEditingTitle ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="flex-1 text-xl font-bold text-[#051a3e] border border-[#0052cc] rounded-xl p-2 focus:outline-none"
              />
              <button onClick={handleSaveTitle} className="px-3 py-2 bg-[#0052cc] text-white text-xs font-bold rounded-xl">
                {isVi ? 'Lưu' : 'Save'}
              </button>
              <button onClick={() => setIsEditingTitle(false)} className="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl">
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
            </div>
          ) : (
            <h1 onClick={() => setIsEditingTitle(true)} className="text-2xl font-black text-[#051a3e] tracking-tight hover:text-[#0052cc] cursor-pointer">
              {issue.title}
            </h1>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4 border-t border-slate-100">
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#737685]">{isVi ? 'Mô tả chi tiết' : 'Description'}</h3>
                {!isEditingDesc && (
                  <button onClick={() => setIsEditingDesc(true)} className="text-xs font-semibold text-[#0052cc] hover:underline cursor-pointer">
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
                    <button onClick={handleSaveDesc} className="px-3 py-1.5 bg-[#0052cc] text-white text-xs font-bold rounded-xl">
                      {isVi ? 'Lưu' : 'Save'}
                    </button>
                    <button onClick={() => setIsEditingDesc(false)} className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl">
                      {isVi ? 'Hủy' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs sm:text-sm text-[#051a3e] leading-relaxed whitespace-pre-line bg-[#faf9ff] p-4 rounded-2xl border border-[#c3c6d6]/40">
                  {issue.description || 'No description provided.'}
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'comments' ? 'bg-[#0052cc] text-white shadow-xs' : 'text-[#535f73] hover:bg-[#f1f3ff]'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Bình luận' : 'Comments'} ({comments.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('attachments')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'attachments' ? 'bg-[#0052cc] text-white shadow-xs' : 'text-[#535f73] hover:bg-[#f1f3ff]'
                  }`}
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{isVi ? 'Tệp đính kèm' : 'Attachments'} ({attachments.length})</span>
                </button>
              </div>

              {discussionError && <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"><span>!</span>{discussionError}</div>}
              {discussionSuccess && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700"><span>✓</span>{discussionSuccess}</div>}

              {activeTab === 'comments' && (
                <div className="space-y-4">
                  <div className="border border-[#c3c6d6]/80 rounded-2xl p-3 bg-[#faf9ff] space-y-2 relative">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={isVi ? 'Viết bình luận...' : 'Write comment...'}
                      className="w-full text-xs text-[#051a3e] focus:outline-none min-h-[70px] bg-transparent"
                    />
                    {mentionQuery !== null && (
                      <div className="absolute bottom-full left-3 right-3 z-20 mb-2 max-h-44 overflow-y-auto rounded-xl border border-[#c3c6d6] bg-white p-1 shadow-lg">
                        {mentionCandidates.length > 0 ? mentionCandidates.map((member) => (
                          <button key={String(member.id || member.email)} type="button" onClick={() => insertMention(member)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs hover:bg-[#e9edff]">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0052cc] text-[10px] font-bold text-white">{member.initials || member.name.slice(0, 1)}</span>
                            <span className="font-semibold text-[#051a3e]">{member.name}</span>
                          </button>
                        )) : <p className="px-3 py-2 text-xs text-[#737685]">{isVi ? 'Không tìm thấy thành viên phù hợp.' : 'No matching project members.'}</p>}
                      </div>
                    )}                    <div className="flex justify-end">
                      <button
                        onClick={handleAddComment}
                        disabled={!commentText.trim() || commentLoading}
                        className="px-4 py-1.5 bg-[#003d9b] text-white text-xs font-bold rounded-xl"
                      >
                        {commentLoading ? (isVi ? 'Đang gửi…' : 'Posting…') : (isVi ? 'Gửi bình luận' : 'Post comment')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {comments.map((c) => (
                      <div key={c.id} className="p-3 bg-[#faf9ff] rounded-2xl border border-[#c3c6d6]/50 space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-[#051a3e]">
                          <span>{c.author?.name}</span>
                          <span className="text-[10px] text-[#737685] font-normal">{formatDate(c.createdAt)}</span>
                        </div>
                        <p className="text-xs text-[#434654]">{c.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'attachments' && (
                <div className="space-y-4">
                  <label className="border-2 border-dashed border-[#c3c6d6] hover:border-[#0052cc] rounded-2xl p-5 flex flex-col items-center justify-center gap-2 cursor-pointer bg-[#faf9ff]">
                    <Upload className="w-6 h-6 text-[#0052cc]" />
                    <span className="text-xs font-bold text-[#051a3e]">{isVi ? 'Tải tệp đính kèm' : 'Upload attachment'}</span>
                    <input type="file" onChange={handleFileUpload} className="hidden" />
                  </label>
                  {attachments.length > 0 && <div className="space-y-2">{attachments.map((attachment) => <div key={attachment.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#c3c6d6]/60 bg-white px-3 py-2.5"><div className="min-w-0"><p className="truncate text-xs font-semibold text-[#051a3e]">{attachment.fileName}</p><p className="text-[10px] text-[#737685]">{formatDate(attachment.createdAt)}</p></div><div className="flex shrink-0 items-center gap-1"><button type="button" onClick={() => handleDownloadAttachment(attachment)} className="rounded-lg p-2 text-[#0052cc] hover:bg-[#e9edff]" title={isVi ? 'Tải xuống' : 'Download'}><Download className="h-4 w-4" /></button>{(canManageAttachments || (attachment.uploadedBy?.id != null && currentUser.id != null && String(attachment.uploadedBy.id) === String(currentUser.id))) && <button type="button" onClick={() => handleDeleteStoredAttachment(attachment.id)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" title={isVi ? 'Xóa tệp' : 'Delete file'}><Trash2 className="h-4 w-4" /></button>}</div></div>)}</div>}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5 bg-[#faf9ff] p-5 rounded-2xl border border-[#c3c6d6]/60">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">{isVi ? 'Trạng thái' : 'Status'}</label>
              <select
                value={issue.status}
                onChange={(e) => onUpdateIssueStatus(issue.id, e.target.value as IssueStatus)}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e]"
              >
                <option value="todo">TO DO</option>
                <option value="in-progress">IN PROGRESS</option>
                <option value="review">IN REVIEW</option>
                <option value="done">DONE</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">{isVi ? 'Độ ưu tiên' : 'Priority'}</label>
              <select
                value={issue.priority}
                onChange={(e) => onUpdateIssue({ ...issue, priority: e.target.value as IssuePriority })}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e]"
              >
                <option value="highest">Highest</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685] mb-1.5">{isVi ? 'Người thực hiện' : 'Assignee'}</label>
              <select
                value={String(issue.assignee?.id || '')}
                onChange={(e) => {
                  const selected = teamMembers.find(m => String(m.id) === e.target.value);
                  if (selected) onUpdateIssue({ ...issue, assignee: selected });
                }}
                className="w-full text-xs font-bold bg-white border border-[#c3c6d6]/80 rounded-xl p-2.5 text-[#051a3e]"
              >
                {teamMembers.map((m) => (
                  <option key={String(m.id)} value={String(m.id)}>{m.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 border-t border-[#c3c6d6]/50 pt-4">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737685]">{isVi ? 'Hạn hoàn thành' : 'Due date'}</label>
              <input type="date" value={issue.dueDate ? issue.dueDate.slice(0, 10) : ''} onChange={(event) => onUpdateIssue({ ...issue, dueDate: event.target.value ? `${event.target.value}T00:00:00.000Z` : null })} className="w-full rounded-xl border border-[#c3c6d6]/80 bg-white p-2 text-xs font-semibold text-[#051a3e]" />
              <p className="text-[11px] text-[#737685]">{issue.dueDate ? `${isVi ? 'Hạn: ' : 'Due: '}${formatDate(issue.dueDate)}` : (isVi ? 'Chưa đặt hạn.' : 'No due date set.')}</p>
            </div>
            <div className="space-y-2 border-t border-[#c3c6d6]/50 pt-4">
              <div className="flex items-center justify-between"><label className="text-[11px] font-bold uppercase tracking-wider text-[#737685]">{isVi ? 'Nhãn' : 'Tags'}</label><button type="button" onClick={() => setIsAddingTag((value) => !value)} className="rounded-lg p-1 text-[#0052cc] hover:bg-[#e9edff]" title={isVi ? 'Tạo nhãn' : 'Create tag'}><Plus className="h-4 w-4" /></button></div>
              {taskTags.length > 0 && <div className="flex flex-wrap gap-1.5">{taskTags.map((tag) => <span key={tag.id} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold" style={{ backgroundColor: `${tag.color}20`, color: tag.color }}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tag.color }} />{tag.name}<button type="button" onClick={() => removeTaskTag(tag.id)} className="rounded p-0.5 hover:bg-black/10" title={isVi ? 'Gỡ nhãn' : 'Remove tag'}><X className="h-3 w-3" /></button></span>)}</div>}
              <select value="" disabled={tagLoading || projectTags.filter((tag) => !taskTags.some((assigned) => assigned.id === tag.id)).length === 0} onChange={(event) => { if (event.target.value) assignTaskTag(Number(event.target.value)); }} className="w-full rounded-xl border border-[#c3c6d6]/80 bg-white p-2 text-xs font-semibold text-[#051a3e] disabled:opacity-60"><option value="">{tagLoading ? (isVi ? 'Đang tải nhãn...' : 'Loading tags...') : (isVi ? 'Gán nhãn có sẵn...' : 'Assign an existing tag...')}</option>{projectTags.filter((tag) => !taskTags.some((assigned) => assigned.id === tag.id)).map((tag) => <option key={tag.id} value={tag.id}>{tag.name}</option>)}</select>
              {isAddingTag && <div className="space-y-2 rounded-xl border border-[#c3c6d6]/60 bg-white p-2"><input value={newTagName} onChange={(event) => setNewTagName(event.target.value)} placeholder={isVi ? 'Tên nhãn' : 'Tag name'} className="w-full rounded-lg border border-[#c3c6d6] px-2 py-1.5 text-xs outline-none focus:border-[#0052cc]" /><div className="flex items-center justify-between gap-2"><input type="color" value={newTagColor} onChange={(event) => setNewTagColor(event.target.value)} className="h-8 w-9 cursor-pointer rounded border-0 bg-transparent" /><button type="button" onClick={createProjectTag} disabled={!newTagName.trim()} className="rounded-lg bg-[#003d9b] px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50">{isVi ? 'Tạo' : 'Create'}</button></div></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
