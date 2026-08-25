import React from 'react'
import { AlertTriangle, Flame, FolderKanban, Gauge, TrendingUp } from 'lucide-react'
import { Language, Project } from '../../../shared/types'

export type DashboardMetricFilter = 'all' | 'active' | 'archived' | 'progress'

interface DashboardMetricsProps { projects: Project[]; language: Language; activeFilter: DashboardMetricFilter; onSelectFilter: (filter: DashboardMetricFilter) => void }

export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({ projects, language, activeFilter, onSelectFilter }) => {
  const isVi = language === 'vi'
  const total = projects.length
  const active = projects.filter((project) => String(project.status).toLowerCase() === 'active').length
  const archived = projects.filter((project) => String(project.status).toLowerCase() === 'archived').length
  const average = total ? Math.round(projects.reduce((sum, project) => sum + (project.progress || 0), 0) / total) : 0
  const cards = [
    { id: 'all' as const, label: isVi ? 'Tổng số dự án' : 'Total projects', value: total, detail: isVi ? `${active} đang hoạt động` : `${active} active`, icon: FolderKanban, color: 'text-[#003d9b]', iconBg: 'bg-[#f1f3ff]' },
    { id: 'active' as const, label: isVi ? 'Dự án đang chạy' : 'Active projects', value: active, detail: isVi ? 'Bấm để xem các dự án đang hoạt động' : 'View active projects', icon: Flame, color: 'text-orange-600', iconBg: 'bg-orange-50' },
    { id: 'archived' as const, label: isVi ? 'Dự án đã lưu trữ' : 'Archived projects', value: archived, detail: isVi ? 'Bấm để xem các dự án đã lưu trữ' : 'View archived projects', icon: AlertTriangle, color: 'text-slate-600', iconBg: 'bg-slate-100' },
    { id: 'progress' as const, label: isVi ? 'Tiến độ trung bình' : 'Avg progress', value: `${average}%`, detail: isVi ? 'Bấm để xem toàn bộ tiến độ' : 'View all project progress', icon: Gauge, color: 'text-[#003d9b]', iconBg: 'bg-[#f1f3ff]' },
  ]

  return <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {cards.map((card) => { const Icon = card.icon; const selected = activeFilter === card.id; return <button key={card.id} onClick={() => onSelectFilter(selected ? 'all' : card.id)} aria-pressed={selected} className={`rounded-2xl border bg-white p-5 text-left shadow-xs transition-all ${selected ? 'border-[#0052cc] ring-2 ring-[#d4e0f8]' : 'border-[#c3c6d6]/60 hover:border-[#0052cc]/50 hover:shadow-md'}`}>
      <div className="mb-2 flex items-center justify-between"><span className={`text-[11px] font-bold uppercase tracking-wider ${card.color}`}>{card.label}</span><span className={`rounded-xl p-2 ${card.iconBg} ${card.color}`}><Icon className="h-4 w-4" /></span></div>
      <div className={`text-3xl font-black tracking-tight ${card.color}`}>{card.value}</div>
      <div className="mt-2 flex items-center gap-1 text-xs text-[#576377]">{card.id === 'all' && <TrendingUp className="h-3 w-3 text-[#0058b6]" />}{card.detail}</div>
    </button> })}
  </section>
}