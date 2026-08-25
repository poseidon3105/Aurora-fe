import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, CheckCircle2, ChevronDown, ClipboardList, FolderKanban, LogOut, Plus, Save, Trash2, UserRound, UsersRound, X } from 'lucide-react'
import { AxiosError } from 'axios'
import { auroraApi, Checklist, ChecklistStatus, Profile, Project, ProjectMember, Task, TaskSummary } from '../../lib/auroraApi'
import { AuroraLogo } from '../../shared/components/common/AuroraLogo'

type View = 'projects' | 'project' | 'checklist' | 'members' | 'profile'
type Notice = { kind: 'success' | 'error'; text: string } | null

const statusNames: Record<number, string> = { 1: 'TODO', 2: 'IN_PROGRESS', 3: 'REVIEW', 4: 'DONE' }

function readError(error: unknown) {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message
    return Array.isArray(message) ? message.join(', ') : message || 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.'
  }
  return 'Không thể hoàn tất yêu cầu. Vui lòng thử lại.'
}

function memberName(member: ProjectMember) { return member.user?.fullName ?? member.fullName ?? `Người dùng #${member.userId}` }
function memberEmail(member: ProjectMember) { return member.user?.email ?? member.email ?? '' }
function memberRole(member: ProjectMember) { return typeof member.role === 'string' ? member.role : member.role?.name ?? 'Không xác định' }

function TextField({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="field"><span>{label}</span><input {...props} /></label>
}

function TextArea({ label, ...props }: { label: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <label className="field"><span>{label}</span><textarea {...props} /></label>
}

export function WorkspacePage({ onLogout }: { onLogout: () => void }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [summary, setSummary] = useState<TaskSummary | null>(null)
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [view, setView] = useState<View>('projects')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const [showProjectForm, setShowProjectForm] = useState(false)
  const [showChecklistForm, setShowChecklistForm] = useState(false)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showInviteForm, setShowInviteForm] = useState(false)

  const isManager = useMemo(() => members.some((m) => m.userId === profile?.id && memberRole(m) === 'PROJECT_MANAGER'), [members, profile?.id])

  const run = async (work: () => Promise<void>, success?: string) => {
    setBusy(true)
    setNotice(null)
    try { await work(); if (success) setNotice({ kind: 'success', text: success }) }
    catch (error) { setNotice({ kind: 'error', text: readError(error) }) }
    finally { setBusy(false) }
  }

  const loadProjects = useCallback(async () => {
    const [nextProfile, nextProjects] = await Promise.all([auroraApi.profile(), auroraApi.projects()])
    setProfile(nextProfile)
    setProjects(nextProjects)
  }, [])

  const loadProject = useCallback(async (project: Project) => {
    setLoading(true)
    setNotice(null)
    try {
      const [canonicalProject, nextChecklists, nextMembers, nextSummary] = await Promise.all([
        auroraApi.project(project.id), auroraApi.checklists(project.id), auroraApi.members(project.id), auroraApi.summary(project.id),
      ])
      setSelectedProject(canonicalProject)
      setProjects((previous) => previous.map((item) => item.id === canonicalProject.id ? canonicalProject : item))
      setChecklists(nextChecklists)
      setMembers(nextMembers)
      setSummary(nextSummary)
      setSelectedChecklist(null)
      setTasks([])
      setView('project')
    } catch (error) { setNotice({ kind: 'error', text: readError(error) }) }
    finally { setLoading(false) }
  }, [])

  const loadChecklist = useCallback(async (checklist: Checklist) => {
    setLoading(true)
    setNotice(null)
    try {
      const [canonicalChecklist, nextTasks] = await Promise.all([auroraApi.checklist(checklist.id), auroraApi.tasks(checklist.id)])
      setSelectedChecklist(canonicalChecklist)
      setTasks(nextTasks.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)))
      setView('checklist')
    } catch (error) { setNotice({ kind: 'error', text: readError(error) }) }
    finally { setLoading(false) }
  }, [])

  const refreshProject = async () => { if (selectedProject) await loadProject(selectedProject) }
  const refreshChecklist = async () => { if (selectedChecklist) await loadChecklist(selectedChecklist) }

  useEffect(() => { loadProjects().catch((error) => setNotice({ kind: 'error', text: readError(error) })).finally(() => setLoading(false)) }, [loadProjects])

  const backToProjects = () => { setView('projects'); setSelectedProject(null); setSelectedChecklist(null); setChecklists([]); setMembers([]); setTasks([]); loadProjects().catch(() => {}) }

  if (loading) return <main className="page"><div className="skeleton h-10 w-52" /><div className="grid-cards">{[1, 2, 3].map((key) => <div className="card skeleton h-48" key={key} />)}</div></main>

  return <main className="page">
    <header className="app-header">
      <button className="brand" onClick={backToProjects} aria-label="Về danh sách dự án"><AuroraLogo /></button>
      <nav aria-label="Điều hướng không gian làm việc">
        <button className={view === 'projects' ? 'nav-link active' : 'nav-link'} onClick={backToProjects}>Dự án</button>
        {selectedProject && <button className={view === 'members' ? 'nav-link active' : 'nav-link'} onClick={() => setView('members')}>Thành viên</button>}
      </nav>
      <div className="header-actions">
        <button className="nav-link" onClick={() => setView('profile')}><UserRound aria-hidden="true" /> {profile?.fullName || 'Hồ sơ'}</button>
        <button className="icon-button" onClick={onLogout} aria-label="Đăng xuất"><LogOut aria-hidden="true" /></button>
      </div>
    </header>

    {notice && <div className={notice.kind === 'success' ? 'notice success' : 'notice error'} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.text}<button aria-label="Đóng thông báo" onClick={() => setNotice(null)}><X aria-hidden="true" /></button></div>}

    {view === 'projects' && <ProjectsView projects={projects} onSelect={loadProject} showForm={showProjectForm} setShowForm={setShowProjectForm} busy={busy}
      onCreate={(data) => run(async () => { await auroraApi.createProject(data); await loadProjects(); setShowProjectForm(false) }, '�� t?o d? �n.')} />}

    {view === 'project' && selectedProject && <ProjectView project={selectedProject} checklists={checklists} summary={summary} busy={busy}
      onBack={backToProjects} onChecklist={loadChecklist} showForm={showChecklistForm} setShowForm={setShowChecklistForm}
      onCreateChecklist={(data) => run(async () => { await auroraApi.createChecklist(selectedProject.id, data); await refreshProject(); setShowChecklistForm(false) }, '�� t?o checklist.')}
      onStatus={(id, status) => run(async () => { await auroraApi.changeChecklistStatus(id, status); await refreshProject() }, '�� c?p nh?t tr?ng th�i checklist.')}
      onDelete={(id) => run(async () => { await auroraApi.deleteChecklist(id); await refreshProject() }, '�� x�a checklist.')}
      onLifecycle={(action) => run(async () => { if (action === 'archive') await auroraApi.archiveProject(selectedProject.id); else if (action === 'complete') await auroraApi.completeProject(selectedProject.id); else await auroraApi.deleteProject(selectedProject.id); await loadProjects(); if (action === 'delete') backToProjects(); else await refreshProject() }, action === 'delete' ? '�� x�a d? �n.' : '�� c?p nh?t v�ng d?i d? �n.')} />}

    {view === 'checklist' && selectedProject && selectedChecklist && <ChecklistView project={selectedProject} checklist={selectedChecklist} tasks={tasks} members={members} busy={busy}
      onBack={() => { setView('project'); setSelectedChecklist(null) }} showTaskForm={showTaskForm} setShowTaskForm={setShowTaskForm}
      onCreateTask={(data) => run(async () => { await auroraApi.createTask(selectedChecklist.id, data); await refreshChecklist(); setShowTaskForm(false) }, '�� t?o c�ng vi?c.')}
      onStatus={(id, status) => run(async () => { await auroraApi.changeTaskStatus(id, status); await refreshChecklist() }, '�� c?p nh?t tr?ng th�i c�ng vi?c.')}
      onAssign={(id, assigneeId) => run(async () => { await auroraApi.assignTask(id, assigneeId); await refreshChecklist() }, '�� giao c�ng vi?c.')}
      onMove={(task, position) => run(async () => { await auroraApi.reorderTask(task.id, position); await refreshChecklist() }, '�� s?p x?p l?i c�ng vi?c.')}
      onDelete={(id) => run(async () => { await auroraApi.deleteTask(id); await refreshChecklist() }, '�� x�a c�ng vi?c.')} />}

    {view === 'members' && selectedProject && <MembersView project={selectedProject} members={members} profile={profile} manager={isManager} busy={busy} showForm={showInviteForm} setShowForm={setShowInviteForm}
      onBack={() => setView('project')} onInvite={(email) => run(async () => { await auroraApi.inviteMember(selectedProject.id, email, 3); setShowInviteForm(false) }, '�� g?i l?i m?i.')} 
      onRole={(memberId) => run(async () => { await auroraApi.updateMemberRole(selectedProject.id, memberId, 3); await refreshProject() }, '�� c?p nh?t vai tr�.')}
      onRemove={(memberId) => run(async () => { await auroraApi.removeMember(selectedProject.id, memberId); await refreshProject() }, '�� x�a th�nh vi�n.')}
      onLeave={() => run(async () => { await auroraApi.leaveProject(selectedProject.id); await loadProjects(); backToProjects() }, '�� r?i d? �n.')} />}

    {view === 'profile' && profile && <ProfileView profile={profile} busy={busy} onBack={() => setView(selectedProject ? 'project' : 'projects')}
      onUpdate={(fullName) => run(async () => { await auroraApi.updateProfile({ fullName }); const next = await auroraApi.profile(); setProfile(next) }, '�� c?p nh?t h? so.')}
      onPassword={(otp, password) => run(async () => { await auroraApi.changePassword(otp, password) }, '�� d?i m?t kh?u.')} />}
  </main>
}

function ProjectsView({ projects, onSelect, showForm, setShowForm, onCreate, busy }: { projects: Project[]; onSelect: (project: Project) => void; showForm: boolean; setShowForm: (value: boolean) => void; onCreate: (data: { name: string; description?: string; startDate?: string; endDate?: string }) => void; busy: boolean }) {
  return <section className="section"><div className="section-heading"><div><p className="eyebrow">WORKSPACE</p><h1>Dự án</h1><p>Chọn một dự án để xem checklist, công việc và thành viên.</p></div><button className="button primary" onClick={() => setShowForm(!showForm)}><Plus aria-hidden="true" /> Tạo dự án</button></div>
    {showForm && <ProjectForm busy={busy} onCancel={() => setShowForm(false)} onSubmit={onCreate} />}
    {projects.length === 0 ? <Empty icon={<FolderKanban />} title="Chưa có dự án" detail="Tạo dự án đầu tiên để bắt đầu quản lý checklist và công việc." /> : <div className="grid-cards">{projects.map((project) => <button className="card project-card" key={project.id} onClick={() => onSelect(project)} aria-label={`Mở dự án ${project.name}`}><div className="card-top"><FolderKanban aria-hidden="true" /><span className="status">Trạng thái: {project.status}</span></div><h2>{project.name}</h2><p>{project.description || 'Không có mô tả.'}</p><dl className="details"><div><dt>Bắt đầu</dt><dd>{project.startDate || '—'}</dd></div><div><dt>Kết thúc</dt><dd>{project.endDate || '—'}</dd></div></dl></button>)}</div>}</section>
}

function ProjectView({ project, checklists, summary, onBack, onChecklist, showForm, setShowForm, onCreateChecklist, onStatus, onDelete, onLifecycle, busy }: { project: Project; checklists: Checklist[]; summary: TaskSummary | null; onBack: () => void; onChecklist: (item: Checklist) => void; showForm: boolean; setShowForm: (value: boolean) => void; onCreateChecklist: (data: { title: string; description?: string; dueDate?: string }) => void; onStatus: (id: number, status: ChecklistStatus) => void; onDelete: (id: number) => void; onLifecycle: (action: 'archive' | 'complete' | 'delete') => void; busy: boolean }) {
  return <section className="section"><button className="back-link" onClick={onBack}><ArrowLeft aria-hidden="true" /> Tất cả dự án</button><div className="section-heading"><div><p className="eyebrow">PROJECT</p><h1>{project.name}</h1><p>{project.description || 'Không có mô tả.'}</p></div><span className="status large">Trạng thái: {project.status}</span></div>
    <div className="overview"><div className="card"><h2>Thông tin dự án</h2><dl className="details"><div><dt>Ngày bắt đầu</dt><dd>{project.startDate || '—'}</dd></div><div><dt>Ngày kết thúc</dt><dd>{project.endDate || '—'}</dd></div><div><dt>Chủ sở hữu</dt><dd>{project.owner?.fullName || `Người dùng #${project.ownerId}`}</dd></div></dl></div><div className="card"><h2>Tóm tắt công việc</h2><div className="summary">{[['Tổng', summary?.totalTasks], ['Cần làm', summary?.todo], ['Đang làm', summary?.inProgress], ['Chờ duyệt', summary?.review], ['Hoàn tất', summary?.done]].map(([label, value]) => <div key={String(label)}><strong>{value ?? '—'}</strong><span>{label}</span></div>)}</div></div></div>
    <details className="actions"><summary>Thao tác vòng đời dự án</summary><div><button className="button secondary" disabled={busy} onClick={() => onLifecycle('complete')}>Hoàn thành</button><button className="button secondary" disabled={busy} onClick={() => onLifecycle('archive')}>Lưu trữ</button><button className="button danger" disabled={busy} onClick={() => { if (window.confirm('Xóa dự án này?')) onLifecycle('delete') }}><Trash2 aria-hidden="true" /> Xóa dự án</button></div></details>
    <div className="section-heading compact"><div><h2>Checklists</h2><p>Danh sách checklist thuộc dự án này.</p></div><button className="button primary" onClick={() => setShowForm(!showForm)}><Plus aria-hidden="true" /> Tạo checklist</button></div>
    {showForm && <ChecklistForm busy={busy} onCancel={() => setShowForm(false)} onSubmit={onCreateChecklist} />}
    {checklists.length === 0 ? <Empty icon={<ClipboardList />} title="Chưa có checklist" detail="Tạo checklist để nhóm các công việc của dự án." /> : <div className="checklist-list">{checklists.map((item) => <article className="card checklist-card" key={item.id}><button className="card-link" onClick={() => onChecklist(item)}><h3>{item.title}</h3><p>{item.description || 'Không có mô tả.'}</p><p className="muted">Trạng thái: {item.status} · Hạn: {item.dueDate || '—'}</p></button><div className="row-actions"><label className="sr-only" htmlFor={`checklist-status-${item.id}`}>Trạng thái checklist</label><select id={`checklist-status-${item.id}`} value={item.status} onChange={(event) => onStatus(item.id, event.target.value as ChecklistStatus)} disabled={busy}><option value="OPEN">OPEN</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="DONE">DONE</option></select><button className="icon-button danger-text" aria-label={`Xóa checklist ${item.title}`} disabled={busy} onClick={() => { if (window.confirm('Xóa checklist này? Công việc chưa hoàn thành có thể khiến thao tác bị từ chối.')) onDelete(item.id) }}><Trash2 aria-hidden="true" /></button></div></article>)}</div>}</section>
}

function ChecklistView({ project, checklist, tasks, members, onBack, showTaskForm, setShowTaskForm, onCreateTask, onStatus, onAssign, onMove, onDelete, busy }: { project: Project; checklist: Checklist; tasks: Task[]; members: ProjectMember[]; onBack: () => void; showTaskForm: boolean; setShowTaskForm: (value: boolean) => void; onCreateTask: (data: { title: string; description?: string; assigneeId?: number; dueDate?: string }) => void; onStatus: (id: number, status: number) => void; onAssign: (id: number, assigneeId: number) => void; onMove: (task: Task, position: number) => void; onDelete: (id: number) => void; busy: boolean }) {
  return <section className="section"><button className="back-link" onClick={onBack}><ArrowLeft aria-hidden="true" /> {project.name}</button><div className="section-heading"><div><p className="eyebrow">CHECKLIST</p><h1>{checklist.title}</h1><p>{checklist.description || 'Không có mô tả.'}</p><p className="muted">Trạng thái: {checklist.status} · Hạn: {checklist.dueDate || '—'}</p></div><button className="button primary" onClick={() => setShowTaskForm(!showTaskForm)}><Plus aria-hidden="true" /> Tạo công việc</button></div>
    {showTaskForm && <TaskForm members={members} busy={busy} onCancel={() => setShowTaskForm(false)} onSubmit={onCreateTask} />}
    {tasks.length === 0 ? <Empty icon={<CheckCircle2 />} title="Chưa có công việc" detail="Tạo công việc đầu tiên cho checklist này." /> : <div className="task-list">{tasks.map((task, index) => <article className="task-row" key={task.id}><div className="task-main"><h2>{task.title}</h2>{task.description && <p>{task.description}</p>}<p className="muted">Trạng thái: {task.status?.name || statusNames[task.statusId] || task.statusId} · Hạn: {task.dueDate || '—'} · Người thực hiện: {task.assignee?.fullName || 'Chưa giao'}</p></div><div className="task-controls"><label className="sr-only" htmlFor={`task-status-${task.id}`}>Trạng thái {task.title}</label><select id={`task-status-${task.id}`} value={task.statusId} disabled={busy} onChange={(event) => onStatus(task.id, Number(event.target.value))}>{Object.entries(statusNames).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select><label className="sr-only" htmlFor={`task-assignee-${task.id}`}>Người thực hiện {task.title}</label><select id={`task-assignee-${task.id}`} value={task.assigneeId ?? ''} disabled={busy} onChange={(event) => { if (event.target.value) onAssign(task.id, Number(event.target.value)) }}><option value="">Chưa giao</option>{members.map((member) => <option key={member.id} value={member.userId}>{memberName(member)}</option>)}</select><div className="move-buttons"><button className="icon-button" disabled={busy || index === 0} aria-label={`Đưa ${task.title} lên`} onClick={() => onMove(task, index - 1)}>↑</button><button className="icon-button" disabled={busy || index === tasks.length - 1} aria-label={`Đưa ${task.title} xuống`} onClick={() => onMove(task, index + 1)}>↓</button><button className="icon-button danger-text" disabled={busy} aria-label={`Xóa ${task.title}`} onClick={() => { if (window.confirm('Xóa công việc này?')) onDelete(task.id) }}><Trash2 aria-hidden="true" /></button></div></div></article>)}</div>}</section>
}

function MembersView({ project, members, profile, manager, onBack, showForm, setShowForm, onInvite, onRole, onRemove, onLeave, busy }: { project: Project; members: ProjectMember[]; profile: Profile | null; manager: boolean; onBack: () => void; showForm: boolean; setShowForm: (value: boolean) => void; onInvite: (email: string) => void; onRole: (id: number) => void; onRemove: (id: number) => void; onLeave: () => void; busy: boolean }) {
  return <section className="section"><button className="back-link" onClick={onBack}><ArrowLeft aria-hidden="true" /> {project.name}</button><div className="section-heading"><div><p className="eyebrow">PROJECT MEMBERS</p><h1>Thành viên</h1><p>Vai trò và quyền thao tác luôn do backend xác nhận.</p></div>{manager && <button className="button primary" onClick={() => setShowForm(!showForm)}><Plus aria-hidden="true" /> Mời thành viên</button>}</div>
    {showForm && <InviteForm busy={busy} onCancel={() => setShowForm(false)} onSubmit={onInvite} />}
    <div className="member-list">{members.map((member) => { const isOwner = member.userId === project.ownerId; const isCurrent = member.userId === profile?.id; return <article className="member-row" key={member.id}><UserRound aria-hidden="true" /><div><h2>{memberName(member)}</h2><p>{memberEmail(member)} · Vai trò: {memberRole(member)}</p></div><div className="row-actions">{manager && !isOwner && !isCurrent && <><button className="button secondary" disabled={busy} onClick={() => onRole(member.id)}>Đặt Project Member</button><button className="icon-button danger-text" aria-label={`Xóa ${memberName(member)} khỏi dự án`} disabled={busy} onClick={() => { if (window.confirm('Xóa thành viên này khỏi dự án?')) onRemove(member.id) }}><Trash2 aria-hidden="true" /></button></>}</div></article> })}</div><button className="button secondary" disabled={busy} onClick={() => { if (window.confirm('Rời khỏi dự án này?')) onLeave() }}>Rời dự án</button></section>
}

function ProfileView({ profile, onBack, onUpdate, onPassword, busy }: { profile: Profile; onBack: () => void; onUpdate: (fullName: string) => void; onPassword: (otp: string, password: string) => void; busy: boolean }) {
  return <section className="section narrow"><button className="back-link" onClick={onBack}><ArrowLeft aria-hidden="true" /> Quay lại</button><div className="section-heading"><div><p className="eyebrow">PROFILE</p><h1>Hồ sơ tài khoản</h1><p>Email: {profile.email}</p></div></div><form noValidate className="card form" onSubmit={(event) => { event.preventDefault(); onUpdate(new FormData(event.currentTarget).get('fullName') as string) }}><TextField label="Họ và tên" name="fullName" defaultValue={profile.fullName} required /><button className="button primary" disabled={busy}><Save aria-hidden="true" /> Lưu hồ sơ</button></form><PasswordForm busy={busy} onSubmit={onPassword} /></section>
}

function ProjectForm({ onSubmit, onCancel, busy }: { onSubmit: (data: { name: string; description?: string; startDate?: string; endDate?: string }) => void; onCancel: () => void; busy: boolean }) { return <form noValidate className="card form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); onSubmit({ name: String(data.get('name')).trim(), description: String(data.get('description')).trim() || undefined, startDate: String(data.get('startDate')) || undefined, endDate: String(data.get('endDate')) || undefined }) }}><TextField label="Tên dự án *" name="name" maxLength={255} required autoFocus /><TextArea label="Mô tả" name="description" /><div className="form-grid"><TextField label="Ngày bắt đầu" type="date" name="startDate" /><TextField label="Ngày kết thúc" type="date" name="endDate" /></div><FormActions busy={busy} onCancel={onCancel} label="Tạo dự án" /></form> }
function ChecklistForm({ onSubmit, onCancel, busy }: { onSubmit: (data: { title: string; description?: string; dueDate?: string }) => void; onCancel: () => void; busy: boolean }) { return <form noValidate className="card form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); onSubmit({ title: String(data.get('title')).trim(), description: String(data.get('description')).trim() || undefined, dueDate: String(data.get('dueDate')).trim() || undefined }) }}><TextField label="Tiêu đề *" name="title" maxLength={255} required autoFocus /><TextArea label="Mô tả" name="description" /><TextField label="Hạn hoàn thành (giữ nguyên định dạng ISO nếu có)" name="dueDate" placeholder="2030-02-15T00:00:00.000Z" /><FormActions busy={busy} onCancel={onCancel} label="Tạo checklist" /></form> }
function TaskForm({ members, onSubmit, onCancel, busy }: { members: ProjectMember[]; onSubmit: (data: { title: string; description?: string; assigneeId?: number; dueDate?: string }) => void; onCancel: () => void; busy: boolean }) { return <form noValidate className="card form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const assignee = String(data.get('assigneeId')); onSubmit({ title: String(data.get('title')).trim(), description: String(data.get('description')).trim() || undefined, assigneeId: assignee ? Number(assignee) : undefined, dueDate: String(data.get('dueDate')).trim() || undefined }) }}><TextField label="Tiêu đề *" name="title" maxLength={255} required autoFocus /><TextArea label="Mô tả" name="description" /><label className="field"><span>Người thực hiện</span><select name="assigneeId"><option value="">Chưa giao</option>{members.map((member) => <option key={member.id} value={member.userId}>{memberName(member)}</option>)}</select></label><TextField label="Hạn hoàn thành (ISO 8601)" name="dueDate" placeholder="2030-02-15T00:00:00.000Z" /><FormActions busy={busy} onCancel={onCancel} label="Tạo công việc" /></form> }
function InviteForm({ onSubmit, onCancel, busy }: { onSubmit: (email: string) => void; onCancel: () => void; busy: boolean }) { return <form noValidate className="card form inline-form" onSubmit={(event) => { event.preventDefault(); onSubmit(String(new FormData(event.currentTarget).get('email')).trim()) }}><TextField label="Email thành viên *" name="email" type="email" required autoFocus /><p className="muted">Lời mời chỉ gửi roleId 3 (Project Member), là mapping duy nhất được xác nhận.</p><FormActions busy={busy} onCancel={onCancel} label="Gửi lời mời" /></form> }
function PasswordForm({ onSubmit, busy }: { onSubmit: (otp: string, password: string) => void; busy: boolean }) { const [sent, setSent] = useState(false); return <form noValidate className="card form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); onSubmit(String(data.get('otp')), String(data.get('newPassword'))) }}><h2>�?i m?t kh?u</h2><p className="muted">Y�u c?u OTP tru?c, sau d� nh?p m� g?m 6 ch? s? v� m?t kh?u m?i.</p><button className="button secondary" type="button" disabled={busy} onClick={async () => { await auroraApi.requestPasswordChange(); setSent(true) }}>G?i OTP</button>{sent && <TextField label="OTP 6 ch? s?" name="otp" inputMode="numeric" pattern="[0-9]{6}" required /> }{sent && <TextField label="M?t kh?u m?i" name="newPassword" type="password" minLength={8} required />}{sent && <button className="button primary" disabled={busy}>�?i m?t kh?u</button>}</form> }
function FormActions({ onCancel, label, busy }: { onCancel: () => void; label: string; busy: boolean }) { return <div className="form-actions"><button className="button secondary" type="button" onClick={onCancel}>Hủy</button><button className="button primary" disabled={busy}>{busy ? 'Đang lưu…' : label}</button></div> }
function Empty({ icon, title, detail }: { icon: React.ReactNode; title: string; detail: string }) { return <div className="empty"><span aria-hidden="true">{icon}</span><h2>{title}</h2><p>{detail}</p></div> }
