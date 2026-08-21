import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, CheckCircle2, Ellipsis, FolderPlus, FolderKanban, Pencil, Plus, Star, Trash2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { api } from '@/lib/api'
import { Button, Card, EmptyState, ErrorBlock, Field, Input, LoadingBlock, Modal, Select, StatusBadge, Textarea } from '@/components/ui'
import { formatDate, getErrorMessage } from '@/lib/utils'

const projectSchema = z.object({ name: z.string().min(2, 'Tên project cần tối thiểu 2 ký tự'), description: z.string().optional(), startDate: z.string().optional(), endDate: z.string().optional(), status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).optional() })
type ProjectForm = z.infer<typeof projectSchema>
type ProjectItem = Awaited<ReturnType<typeof api.projects.list>>[number]

export function DashboardPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null)
  const [deletingProject, setDeletingProject] = useState<ProjectItem | null>(null)
  const [starredIds, setStarredIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('aurora.starred-projects') ?? '[]') as number[] } catch { return [] }
  })
  const location = useLocation()
  useEffect(() => { if (location.state?.openCreate) setCreateOpen(true) }, [location.key, location.state])
  useEffect(() => { localStorage.setItem('aurora.starred-projects', JSON.stringify(starredIds)) }, [starredIds])
  const toggleStar = (projectId: number) => setStarredIds((ids) => ids.includes(projectId) ? ids.filter((id) => id !== projectId) : [...ids, projectId])
  const projects = useQuery({ queryKey: ['projects'], queryFn: api.projects.list })
  const memberQueries = useQueries({ queries: (projects.data ?? []).map((project) => ({ queryKey: ['members', project.id], queryFn: () => api.projects.members(project.id), staleTime: 60_000 })) })
  const totalMembers = new Set(memberQueries.flatMap((query) => (query.data ?? []).map((member) => member.userId))).size
  const active = projects.data?.filter((project) => project.status === 'ACTIVE') ?? []
  const completed = projects.data?.filter((project) => project.status === 'COMPLETED').length ?? 0
  const showStarred = new URLSearchParams(location.search).get('view') === 'starred'
  const visibleProjects = (projects.data ?? []).filter((project) => !showStarred || starredIds.includes(project.id))
  return <div className="enter space-y-6"><section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold uppercase tracking-[.14em] text-primary">Không gian làm việc</p><h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Dự án của bạn</h1><p className="mt-2 text-sm text-muted-foreground">Tập trung vào việc quan trọng và giữ cả đội cùng tiến về phía trước.</p></div><Button onClick={() => setCreateOpen(true)}><Plus className="size-4" />Tạo project</Button></section>
    <section className="grid gap-3 sm:grid-cols-3"><Metric icon={<FolderKanban />} label="Dự án đang chạy" value={active.length} tone="primary" /><Metric icon={<CheckCircle2 />} label="Đã hoàn thành" value={completed} tone="accent" /><Metric icon={<Users />} label="Tổng thành viên" value={totalMembers} tone="muted" /></section>
    <section><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{showStarred ? 'Project đã đánh dấu' : 'Tất cả project'}</h2>{projects.data && <span className="text-sm text-muted-foreground">{visibleProjects.length} project</span>}</div>{projects.isPending ? <LoadingBlock /> : projects.isError ? <ErrorBlock message={getErrorMessage(projects.error)} retry={() => projects.refetch()} /> : visibleProjects.length === 0 ? <EmptyState icon={<FolderPlus className="size-6" />} title="Chưa có project nào" description="Tạo project đầu tiên để tổ chức công việc và mời đội ngũ cùng tham gia." action={<Button onClick={() => setCreateOpen(true)}><Plus className="size-4" />Tạo project</Button>} /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{visibleProjects.map((project) => <ProjectCard key={project.id} project={project} starred={starredIds.includes(project.id)} onToggleStar={toggleStar} onEdit={setEditingProject} onDelete={setDeletingProject} />)}</div>}</section>
    <CreateProjectDialog open={createOpen} onClose={() => setCreateOpen(false)} />
    <EditProjectDialog project={editingProject} onClose={() => setEditingProject(null)} />
    <DeleteProjectDialog project={deletingProject} onClose={() => setDeletingProject(null)} />
  </div>
}

function Metric({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: 'primary' | 'accent' | 'muted' }) {
  const colors = { primary: 'bg-primary/10 text-primary', accent: 'bg-accent/10 text-accent', muted: 'bg-muted text-muted-foreground' }
  return <Card className="flex items-center gap-4 p-4"><span className={`grid size-11 place-items-center rounded-xl ${colors[tone]}`}>{icon}</span><div><p className="text-2xl font-bold tabular-nums">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div></Card>
}

function ProjectCard({ project, starred, onToggleStar, onEdit, onDelete }: { project: ProjectItem; starred: boolean; onToggleStar: (projectId: number) => void; onEdit: (project: ProjectItem) => void; onDelete: (project: ProjectItem) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return <Card className="group flex min-h-56 flex-col rounded-xl border-border/80 bg-card/80 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/55 hover:bg-card"><div className="flex items-start justify-between gap-3"><span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><FolderKanban className="size-5" /></span><div className="relative flex items-center gap-1"><Button variant="ghost" size="sm" className="size-8 shrink-0 p-0" onClick={() => onToggleStar(project.id)} aria-label={starred ? 'Bỏ đánh dấu' : 'Đánh dấu project'}><Star className="size-4" fill={starred ? 'currentColor' : 'none'} /></Button><StatusBadge status={project.status} /><Button variant="ghost" size="sm" className="size-8 shrink-0 p-0" onClick={() => setMenuOpen((open) => !open)} aria-label={'Thao tác với ' + project.name} aria-expanded={menuOpen}><Ellipsis className="size-4" /></Button>{menuOpen && <div className="absolute right-0 top-10 z-20 w-36 overflow-hidden rounded-lg border bg-popover p-1 shadow-xl"><button type="button" onClick={() => { setMenuOpen(false); onEdit(project) }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"><Pencil className="size-3.5" />Chỉnh sửa</button><button type="button" onClick={() => { setMenuOpen(false); onDelete(project) }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-danger hover:bg-danger/10"><Trash2 className="size-3.5" />Xóa project</button></div>}</div></div><div className="mt-5"><h3 className="line-clamp-1 text-lg font-bold">{project.name}</h3><p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{project.description || 'Chưa có mô tả cho project này.'}</p></div><div className="mt-auto flex items-center justify-between border-t pt-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{project.endDate ? 'Hạn ' + formatDate(project.endDate) : 'Không có hạn'}</span><Link to={'/projects/' + project.id} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">Mở <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" /></Link></div></Card>
}
function CreateProjectDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const client = useQueryClient(); const form = useForm<ProjectForm>({ resolver: zodResolver(projectSchema), defaultValues: { name: '', description: '', startDate: '', endDate: '' } })
  const create = useMutation({ mutationFn: api.projects.create, onSuccess: () => { client.invalidateQueries({ queryKey: ['projects'] }); toast.success('Đã tạo project mới'); form.reset(); onClose() }, onError: (error) => toast.error(getErrorMessage(error)) })
  const close = () => { if (!create.isPending) { form.reset(); onClose() } }
  return <Modal open={open} onClose={close} title="Tạo project" footer={<><Button variant="ghost" onClick={close}>Hủy</Button><Button form="create-project" type="submit" loading={create.isPending}>Tạo project</Button></>}><form id="create-project" className="grid gap-4" onSubmit={form.handleSubmit((data) => create.mutate({ ...data, description: data.description || undefined, startDate: data.startDate || undefined, endDate: data.endDate || undefined }))}><Field label="Tên project" required error={form.formState.errors.name?.message}><Input autoFocus placeholder="Ví dụ: Website Aurora" {...form.register('name')} /></Field><Field label="Mô tả"><Textarea placeholder="Mục tiêu và phạm vi của project…" {...form.register('description')} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Ngày bắt đầu"><Input type="date" {...form.register('startDate')} /></Field><Field label="Ngày kết thúc"><Input type="date" {...form.register('endDate')} /></Field></div></form></Modal>
}
function EditProjectDialog({ project, onClose }: { project: ProjectItem | null; onClose: () => void }) {
  const client = useQueryClient()
  const form = useForm<ProjectForm>({ resolver: zodResolver(projectSchema), defaultValues: { name: '', description: '', endDate: '' } })
  useEffect(() => { if (project) form.reset({ name: project.name, description: project.description ?? '', endDate: project.endDate?.slice(0, 10) ?? '', status: project.status }) }, [project, form])
  const update = useMutation({ mutationFn: (data: ProjectForm) => api.projects.update(project!.id, { name: data.name, description: data.description ?? '', endDate: data.endDate, status: data.status }), onSuccess: () => { client.invalidateQueries({ queryKey: ['projects'] }); client.invalidateQueries({ queryKey: ['project', project?.id] }); toast.success('Đã cập nhật project'); onClose() }, onError: (error) => toast.error(getErrorMessage(error)) })
  const close = () => { if (!update.isPending) onClose() }
  return <Modal open={!!project} onClose={close} title="Chỉnh sửa project" footer={<><Button variant="ghost" onClick={close}>Hủy</Button><Button form="edit-project" type="submit" loading={update.isPending}>Lưu thay đổi</Button></>}><form id="edit-project" className="grid gap-4" onSubmit={form.handleSubmit((data) => update.mutate(data))}><Field label="Tên project" required error={form.formState.errors.name?.message}><Input autoFocus {...form.register('name')} /></Field><Field label="Mô tả"><Textarea {...form.register('description')} /></Field><Field label="Ngày kết thúc"><Input type="date" {...form.register('endDate')} /></Field><Field label="Trạng thái project"><Select {...form.register('status')}><option value="ACTIVE">Đang hoạt động</option><option value="COMPLETED">Hoàn thành</option><option value="ARCHIVED">Đã lưu trữ</option></Select></Field></form></Modal>
}

function DeleteProjectDialog({ project, onClose }: { project: ProjectItem | null; onClose: () => void }) {
  const client = useQueryClient()
  const remove = useMutation({ mutationFn: () => api.projects.remove(project!.id), onSuccess: () => { client.invalidateQueries({ queryKey: ['projects'] }); toast.success('Đã xóa project'); onClose() }, onError: (error) => toast.error(getErrorMessage(error)) })
  const close = () => { if (!remove.isPending) onClose() }
  return <Modal open={!!project} onClose={close} title="Xóa project" footer={<><Button variant="ghost" onClick={close}>Hủy</Button><Button variant="danger" onClick={() => remove.mutate()} loading={remove.isPending}>Xóa project</Button></>}><p className="text-sm leading-6 text-muted-foreground">Bạn có chắc muốn xóa project <span className="font-semibold text-foreground">“{project?.name}”</span>? Thao tác này không thể hoàn tác.</p></Modal>
}
