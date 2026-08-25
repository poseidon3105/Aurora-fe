import React, { useEffect, useRef, useState } from 'react'
import { Archive, CalendarDays, ChevronDown, Edit3, Eye, Filter, MoreHorizontal, Trash2, X } from 'lucide-react'
import { Language, Project, ScreenType } from '../../../shared/types'
import { ProjectBadge } from '../../../shared/components/common/ProjectBadge'

interface ProjectListTableProps {
  projects: Project[]
  language: Language
  onSelectProject: (project: Project) => void
  onNavigate: (screen: ScreenType) => void
  onUpdateProject?: (projectId: number, data: { name: string; description?: string; endDate?: string; status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED' }) => Promise<boolean>
  onArchiveProject?: (projectId: number) => void
  onDeleteProject?: (projectId: number) => void
}

function formatDate(value: string | undefined, language: Language) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
}

export const ProjectListTable: React.FC<ProjectListTableProps> = ({ projects, language, onSelectProject, onNavigate, onUpdateProject, onArchiveProject, onDeleteProject }) => {
  const [filterOpen, setFilterOpen] = useState(false)
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const tableViewportRef = useRef<HTMLDivElement | null>(null)
  const [menuPlacement, setMenuPlacement] = useState<'above' | 'below'>('below')
  const [menuCoordinates, setMenuCoordinates] = useState<{ top: number; left: number } | null>(null)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [projectName, setProjectName] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectEndDate, setProjectEndDate] = useState('')
  const [projectStatus, setProjectStatus] = useState<'ACTIVE' | 'COMPLETED' | 'ARCHIVED'>('ACTIVE')
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)
  const [editError, setEditError] = useState('')
  const [savingProject, setSavingProject] = useState(false)
  const canCompleteProject = !!editingProject && editingProject.status === 'active' && editingProject.progress === 100

  const toggleProjectMenu = (projectId: string | number, event: React.MouseEvent<HTMLButtonElement>) => {
    if (openMenuId === projectId) {
      setOpenMenuId(null)
      setMenuCoordinates(null)
      return
    }
    const button = event.currentTarget.getBoundingClientRect()
    const frame = tableViewportRef.current?.getBoundingClientRect()
    const availableBelow = window.innerHeight - button.bottom
    const availableAbove = button.top
    const opensBelow = availableBelow >= 168 || availableBelow >= availableAbove
    setMenuPlacement(opensBelow ? 'below' : 'above')
    setMenuCoordinates({ top: opensBelow ? button.bottom + 8 : Math.max(8, button.top - 168), left: Math.max(8, (frame?.right ?? button.right) - 192) })
    setOpenMenuId(projectId)
  }

  useEffect(() => {
    if (openMenuId === null) return
    const closeMenu = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) { setOpenMenuId(null); setMenuCoordinates(null) }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null)
    }
    document.addEventListener('mousedown', closeMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeMenu)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [openMenuId])
  const isVi = language === 'vi'
  const rows = projects.filter((project) => selectedStatuses.length === 0 || selectedStatuses.includes(String(project.status).toLowerCase()))
  const toggleStatus = (status: string) => setSelectedStatuses((current) => current.includes(status) ? current.filter((item) => item !== status) : [...current, status])
  const selectProject = (project: Project) => { setOpenMenuId(null); onSelectProject(project); onNavigate('checklists') }
  const openEditProject = (project: Project) => {
    setOpenMenuId(null)
    setEditingProject(project)
    setProjectName(project.name)
    setProjectDescription(project.description || '')
    setProjectEndDate(project.endDate ? project.endDate.slice(0, 10) : '')
    setProjectStatus(project.status === 'completed' ? 'COMPLETED' : project.status === 'archived' ? 'ARCHIVED' : 'ACTIVE')
    setStatusMenuOpen(false)
    setEditError('')
  }
  const saveProject = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingProject?.numericId || !projectName.trim() || !onUpdateProject) return
    setEditError('')
    if (projectStatus === 'COMPLETED' && editingProject.status !== 'completed' && !canCompleteProject) {
      setEditError(isVi ? 'Chưa thể hoàn thành dự án: tất cả checklist và công việc phải hoàn thành 100%.' : 'This project cannot be completed until every checklist and task is 100% complete.')
      return
    }
    const originalStatus = editingProject.status === 'completed' ? 'COMPLETED' : editingProject.status === 'archived' ? 'ARCHIVED' : 'ACTIVE'
    setSavingProject(true)
    const saved = await onUpdateProject(editingProject.numericId, { name: projectName, description: projectDescription, endDate: projectEndDate, ...(projectStatus !== originalStatus && { status: projectStatus }) })
    setSavingProject(false)
    if (saved) setEditingProject(null)
  }

  return <><section className="bg-white border border-[#c3c6d6]/60 rounded-3xl shadow-xs overflow-hidden flex flex-col">
    <div className="p-5 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
      <div className="flex items-center gap-2"><h2 className="text-base font-bold text-[#051a3e]">{isVi ? 'Danh sách dự án' : 'Project overview'}</h2><span className="bg-[#e9edff] text-[#003d9b] text-xs font-bold px-2 py-0.5 rounded-full">{rows.length}</span></div>
      <div className="relative"><button onClick={() => setFilterOpen((current) => !current)} className={`min-h-9 text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors flex items-center gap-1.5 ${selectedStatuses.length ? 'bg-[#0052cc] text-white border-[#0052cc]' : 'text-[#535f73] border-[#c3c6d6] hover:bg-[#f1f3ff] hover:text-[#003d9b]'}`} aria-expanded={filterOpen}>
        <Filter className="w-3.5 h-3.5" /><span>{isVi ? 'Lọc' : 'Filter'}{selectedStatuses.length ? ` (${selectedStatuses.length})` : ''}</span>
      </button>{filterOpen && <div className="absolute right-0 top-11 z-30 w-52 rounded-xl border border-[#c3c6d6] bg-white p-2 shadow-lg"><p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#737685]">{isVi ? 'Trạng thái dự án' : 'Project status'}</p>{[['active', isVi ? 'Đang hoạt động' : 'Active'], ['completed', isVi ? 'Hoàn thành' : 'Completed'], ['archived', isVi ? 'Đã lưu trữ' : 'Archived']].map(([value, label]) => <label key={value} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-[#434654] hover:bg-[#f1f3ff]"><input type="checkbox" checked={selectedStatuses.includes(value)} onChange={() => toggleStatus(value)} className="h-4 w-4 rounded border-[#c3c6d6] text-[#0052cc] focus:ring-[#0052cc]" />{label}</label>)}{selectedStatuses.length > 0 && <button onClick={() => setSelectedStatuses([])} className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-xs font-bold text-[#0052cc] hover:bg-[#f1f3ff]">{isVi ? 'Xóa bộ lọc' : 'Clear filters'}</button>}</div>}</div>
    </div>
    <div ref={tableViewportRef} className="overflow-x-auto flex-1">
      <table className="w-full min-w-0 table-fixed text-left border-collapse">
        <thead><tr className="border-b border-[#c3c6d6]/60 bg-[#f1f3ff] text-[#434654] text-[11px] font-bold uppercase tracking-wider"><th className="w-[28%] py-3.5 px-5">{isVi ? 'Tên dự án' : 'Project'}</th><th className="w-[18%] py-3.5 px-4">{isVi ? 'Chủ sở hữu' : 'Owner'}</th><th className="w-[18%] py-3.5 px-4">{isVi ? 'Trạng thái' : 'Status'}</th><th className="w-[16%] py-3.5 px-4">{isVi ? 'Hạn dự án' : 'Due date'}</th><th className="w-[20%] bg-[#f1f3ff] py-3.5 px-4">{isVi ? 'Thao tác' : 'Actions'}</th></tr></thead>
        <tbody className="divide-y divide-[#c3c6d6]/40 text-xs">
          {rows.map((project) => {
            const ownerName = project.lead?.name?.trim() || project.lead?.email || (isVi ? 'Chưa xác định' : 'Not available')
            const ownerInitial = ownerName.charAt(0).toUpperCase() || 'U'
            const rawStatus = String(project.status || '').toLowerCase()
            const status = rawStatus === 'completed' ? { label: isVi ? 'Hoàn thành' : 'Completed', className: 'bg-emerald-100 text-emerald-800' } : rawStatus === 'archived' ? { label: isVi ? 'Đã lưu trữ' : 'Archived', className: 'bg-slate-200 text-slate-700' } : { label: isVi ? 'Đang hoạt động' : 'Active', className: 'bg-[#e1e8ff] text-[#003d9b]' }
            const menuOpen = openMenuId === project.id
            return <tr key={project.id} onClick={() => selectProject(project)} className="hover:bg-[#f1f3ff] transition-colors group cursor-pointer align-middle">
              <td className="py-4 px-5"><div className="flex items-center gap-3 min-w-0"><ProjectBadge project={project} /><div className="min-w-0"><span className="font-bold text-sm text-[#051a3e] group-hover:text-[#003d9b] transition-colors block truncate">{project.name}</span><p className="text-[11px] text-[#737685] line-clamp-1">{project.description || (isVi ? 'Không có mô tả' : 'No description')}</p></div></div></td>
              <td className="py-4 px-4"><div className="inline-flex items-center gap-2 min-w-0" title={ownerName}><span className="w-7 h-7 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shrink-0">{ownerInitial}</span><span className="font-semibold text-[#434654] truncate max-w-[120px]">{ownerName}</span></div></td>
              <td className="py-4 px-4"><span className={`inline-flex min-w-[132px] justify-center items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold ${status.className}`}><span className="w-1.5 h-1.5 rounded-full bg-current" />{status.label}</span></td>
              <td className="py-4 px-4 align-middle"><div className="flex items-center gap-1.5 text-[#535f73] whitespace-nowrap"><CalendarDays className="w-3.5 h-3.5 shrink-0" /><span>{formatDate(project.endDate || project.startDate, language)}</span></div></td>
              <td className="bg-white py-4 px-4 align-middle group-hover:bg-[#f1f3ff]"><div className="relative flex h-9 items-center" onClick={(event) => event.stopPropagation()}><button onClick={(event) => toggleProjectMenu(project.id, event)} className="grid h-8 w-8 place-items-center rounded-lg text-[#535f73] hover:bg-[#e9edff] hover:text-[#003d9b]" title={isVi ? 'Thao tác dự án' : 'Project actions'} aria-label={isVi ? 'Thao tác dự án' : 'Project actions'} aria-expanded={menuOpen}><MoreHorizontal className="h-5 w-5" /></button>{menuOpen && <div ref={menuOpen ? menuRef : undefined} className="fixed z-[80] w-48 rounded-xl border border-[#c3c6d6] bg-white py-1 shadow-2xl" style={menuCoordinates ?? undefined}><button onClick={() => selectProject(project)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[#434654] hover:bg-[#f1f3ff]"><Eye className="h-3.5 w-3.5" />{isVi ? 'Xem chi tiết' : 'View details'}</button>{onUpdateProject && project.numericId && <button onClick={() => openEditProject(project)} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[#434654] hover:bg-[#f1f3ff]"><Edit3 className="h-3.5 w-3.5" />{isVi ? 'Chỉnh sửa dự án' : 'Edit project'}</button>}{onArchiveProject && project.numericId && <button disabled={rawStatus !== 'active'} onClick={() => { if (rawStatus === 'active') { setOpenMenuId(null); onArchiveProject(project.numericId!) } }} className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold ${rawStatus === 'active' ? 'text-[#434654] hover:bg-[#f1f3ff]' : 'cursor-not-allowed text-[#a0a5af]'}`} title={rawStatus === 'active' ? (isVi ? 'Lưu trữ dự án' : 'Archive project') : (isVi ? 'Chỉ dự án đang hoạt động mới có thể lưu trữ' : 'Only active projects can be archived')}><Archive className="h-3.5 w-3.5" />{isVi ? 'Lưu trữ dự án' : 'Archive project'}</button>}{onDeleteProject && project.numericId && <button onClick={() => { setOpenMenuId(null); if (window.confirm(isVi ? 'Bạn có chắc muốn xóa dự án này?' : 'Delete this project?')) onDeleteProject(project.numericId!) }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-[#ba1a1a] hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" />{isVi ? 'Xóa dự án' : 'Delete project'}</button>}</div>}</div></td>
            </tr>
          })}
          {rows.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-[#737685]">{isVi ? 'Không có dự án phù hợp.' : 'No matching projects.'}</td></tr>}
        </tbody>
      </table>
    </div>
  </section>{editingProject && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"><form onSubmit={saveProject} className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#c3c6d6] bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-[#c3c6d6]/60 px-6 py-4"><div><h2 className="text-lg font-bold text-[#051a3e]">{isVi ? 'Chỉnh sửa dự án' : 'Edit project'}</h2><p className="mt-1 text-xs text-[#576377]">{isVi ? 'Cập nhật thông tin dự án.' : 'Update project details.'}</p></div><button type="button" onClick={() => setEditingProject(null)} className="rounded-lg p-1 text-[#576377] hover:bg-[#f1f3ff]" aria-label={isVi ? 'Đóng' : 'Close'}><X className="h-5 w-5" /></button></div><div className="space-y-4 px-6 py-5">{editError && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold leading-relaxed text-red-700">{editError}</div>}<label className="block text-xs font-bold uppercase tracking-wide text-[#434654]"><span>{isVi ? 'Tên dự án *' : 'Project name *'}</span><input required value={projectName} onChange={(event) => setProjectName(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c3c6d6] bg-white px-3 py-2.5 text-sm text-[#051a3e] outline-none focus:border-[#0052cc]" /></label><label className="block text-xs font-bold uppercase tracking-wide text-[#434654]"><span>{isVi ? 'Mô tả' : 'Description'}</span><textarea value={projectDescription} onChange={(event) => setProjectDescription(event.target.value)} rows={3} className="mt-2 w-full resize-none rounded-xl border border-[#c3c6d6] bg-white px-3 py-2.5 text-sm text-[#051a3e] outline-none focus:border-[#0052cc]" /></label><label className="block text-xs font-bold uppercase tracking-wide text-[#434654]"><span>{isVi ? 'Hạn dự án' : 'Project due date'}</span><input type="date" value={projectEndDate} onChange={(event) => setProjectEndDate(event.target.value)} className="mt-2 w-full rounded-xl border border-[#c3c6d6] bg-white px-3 py-2.5 text-sm text-[#051a3e] outline-none focus:border-[#0052cc]" /></label><label className="block text-xs font-bold uppercase tracking-wide text-[#434654]"><span>{isVi ? 'Trạng thái dự án' : 'Project status'}</span><div className="relative mt-2">
  <button type="button" onClick={() => setStatusMenuOpen((open) => !open)} className="flex w-full items-center justify-between rounded-xl border border-[#c3c6d6] bg-white px-3 py-2.5 text-sm font-semibold text-[#051a3e] outline-none transition hover:border-[#0052cc]" aria-haspopup="listbox" aria-expanded={statusMenuOpen}>
    <span>{projectStatus === 'COMPLETED' ? (isVi ? 'Hoàn thành' : 'Completed') : projectStatus === 'ARCHIVED' ? (isVi ? 'Đã lưu trữ' : 'Archived') : (isVi ? 'Đang hoạt động' : 'Active')}</span><ChevronDown className={`h-4 w-4 text-[#535f73] transition-transform ${statusMenuOpen ? 'rotate-180' : ''}`} />
  </button>
  {statusMenuOpen && <div role="listbox" className="absolute bottom-full z-20 mb-2 w-full overflow-hidden rounded-xl border border-[#c3c6d6] bg-white p-1 shadow-xl">
    <button type="button" role="option" aria-selected={projectStatus === 'ACTIVE'} onClick={() => { setProjectStatus('ACTIVE'); setStatusMenuOpen(false); setEditError('') }} className="flex w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#051a3e] hover:bg-[#f1f3ff]">{isVi ? 'Đang hoạt động' : 'Active'}</button>
    <button type="button" role="option" aria-selected={projectStatus === 'COMPLETED'} onClick={() => { if (editingProject.status === 'completed' || canCompleteProject) { setProjectStatus('COMPLETED'); setEditError('') } else { setEditError(isVi ? 'Chưa thể hoàn thành dự án: toàn bộ checklist và công việc phải hoàn thành 100%.' : 'This project cannot be completed until every checklist and task is 100% complete.') } setStatusMenuOpen(false) }} className="flex w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#051a3e] hover:bg-[#f1f3ff]">{isVi ? 'Hoàn thành' : 'Completed'}</button></div>}
</div></label></div><div className="flex justify-end gap-3 border-t border-[#c3c6d6]/60 px-6 py-4"><button type="button" onClick={() => setEditingProject(null)} className="rounded-xl px-4 py-2 text-xs font-bold text-[#535f73] hover:bg-[#f1f3ff]">{isVi ? 'Hủy' : 'Cancel'}</button><button disabled={savingProject || !projectName.trim()} type="submit" className="rounded-xl bg-[#003d9b] px-4 py-2 text-xs font-bold text-white hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:opacity-60">{savingProject ? (isVi ? 'Đang lưu...' : 'Saving...') : (isVi ? 'Lưu thay đổi' : 'Save changes')}</button></div></form></div>}</>
}