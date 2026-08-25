import React, { useMemo } from 'react'
import { ArrowRight, FolderKanban, Search } from 'lucide-react'
import { useApp } from '../../../app/AppContext'
import { ProjectBadge } from '../../../shared/components/common/ProjectBadge'

export const ProjectPicker: React.FC = () => {
  const { projects, language, searchQuery, setActiveProject, navigateTo } = useApp()
  const isVi = language === 'vi'
  const visibleProjects = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase()
    if (!query) return projects
    return projects.filter((project) => [project.name, project.code, project.description].some((value) => value?.toLocaleLowerCase().includes(query)))
  }, [projects, searchQuery])

  const chooseProject = (project: typeof projects[number]) => {
    setActiveProject(project)
    navigateTo('checklists')
  }

  return <main className="mx-auto max-w-7xl space-y-5 pb-24">
    <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
      <span>{isVi ? 'Dự án' : 'Projects'}</span>
      <ArrowRight className="h-3.5 w-3.5 text-[#737685]" />
      <span className="font-semibold text-[#0052cc]">{isVi ? 'Chọn dự án' : 'Choose a project'}</span>
    </div>

    <section className="rounded-2xl border border-[#c3c6d6]/60 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e9edff] text-[#0052cc]"><FolderKanban className="h-5 w-5" /></span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#051a3e] sm:text-2xl">{isVi ? 'Chọn dự án' : 'Choose a project'}</h1>
            <p className="mt-1 text-xs text-[#576377]">{isVi ? 'Chọn dự án để xem danh sách kiểm tra, sau đó mở bảng Kanban của danh sách đó.' : 'Choose a project to view its checklists, then open a checklist Kanban board.'}</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-[#576377]">{visibleProjects.length} {isVi ? 'dự án' : 'projects'}</span>
      </div>
    </section>

    <section className="rounded-2xl border border-[#c3c6d6]/60 bg-white p-5 shadow-xs sm:p-6">
      {visibleProjects.length === 0 ? <div className="py-14 text-center">
        <Search className="mx-auto h-7 w-7 text-[#71809a]" />
        <p className="mt-3 text-sm font-semibold text-[#051a3e]">{isVi ? 'Không tìm thấy dự án' : 'No projects found'}</p>
      </div> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visibleProjects.map((project) => <button key={project.id} type="button" onClick={() => chooseProject(project)} className="group flex min-h-32 flex-col rounded-xl border border-[#d9ddea] bg-[#fbfcff] p-4 text-left transition hover:border-[#0052cc] hover:bg-[#f3f6ff] hover:shadow-sm">
          <div className="flex items-start gap-3">
            <ProjectBadge project={project} />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-bold text-[#051a3e] group-hover:text-[#0052cc]">{project.name}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-[#576377]">{project.description || (isVi ? 'Chưa có mô tả.' : 'No description.')}</p>
            </div>
          </div>
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-[#0052cc]">{isVi ? 'Xem checklist' : 'View checklists'} <ArrowRight className="h-3.5 w-3.5" /></span>
        </button>)}
      </div>}
    </section>
  </main>
}