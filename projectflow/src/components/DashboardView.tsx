import React, { useState } from 'react';
import { 
  FolderKanban, 
  Flame, 
  AlertTriangle, 
  Gauge, 
  Plus, 
  Filter, 
  ChevronRight, 
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  Clock,
  Archive,
  Trash2,
  Edit3,
  Layers,
  MoreVertical,
  Activity as ActivityIcon
} from 'lucide-react';
import { Project, Activity, Language, ScreenType } from '../types';

interface DashboardViewProps {
  projects: Project[];
  activities: Activity[];
  language: Language;
  onNavigate: (screen: ScreenType) => void;
  onOpenCreateModal: () => void;
  onOpenCreateProjectModal: () => void;
  onSelectProject: (p: Project) => void;
  onArchiveProject?: (projectId: number) => void;
  onCompleteProject?: (projectId: number) => void;
  onDeleteProject?: (projectId: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  projects,
  activities,
  language,
  onNavigate,
  onOpenCreateModal,
  onOpenCreateProjectModal,
  onSelectProject,
  onArchiveProject,
  onCompleteProject,
  onDeleteProject,
}) => {
  const [filterActive, setFilterActive] = useState(false);
  const isVi = language === 'vi';

  const displayProjects = filterActive 
    ? projects.filter(p => p.status === 'active')
    : projects;

  const totalProjects = projects.length;
  const activeProjectsCount = projects.filter(p => p.status === 'active').length;
  const atRiskCount = projects.filter(p => p.status === 'at-risk').length;
  const avgProgress = projects.length > 0 
    ? Math.round(projects.reduce((acc, p) => acc + (p.progress || 0), 0) / projects.length) 
    : 0;

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="hover:text-[#003d9b] transition-colors cursor-pointer"
        >
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#051a3e] font-semibold">
          {isVi ? 'Bảng điều khiển Dự án' : 'Projects Dashboard'}
        </span>
      </div>

      {/* Page Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-[#c3c6d6]/60 shadow-xs">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#051a3e] tracking-tight">
            {isVi ? 'Bảng điều khiển Dự án' : 'Projects Dashboard'}
          </h1>
          <p className="text-xs sm:text-sm text-[#434654] mt-1">
            {isVi 
              ? 'Tổng quan về tất cả các dự án, tiến độ hoàn thành mốc mục tiêu và kiểm tra sức khỏe hệ thống.' 
              : 'Overview of all active projects, health metrics and ongoing sprints.'}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <button
            onClick={() => onNavigate('kanban')}
            className="bg-[#e9edff] hover:bg-[#d4e0f8] text-[#003d9b] font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <span>{isVi ? 'Mở Kanban' : 'Open Kanban'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenCreateProjectModal}
            className="bg-[#003d9b] hover:bg-[#0052cc] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{isVi ? 'Tạo Dự án Mới' : 'Create Project'}</span>
          </button>
        </div>
      </header>

      {/* Metrics Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Projects */}
        <div className="bg-white border border-[#c3c6d6]/60 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#0052cc]/50 transition-all group">
          <div className="flex justify-between items-center text-[#434654] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737685]">
              {isVi ? 'Tổng số Dự án' : 'Total Projects'}
            </span>
            <div className="p-2 rounded-xl bg-[#f1f3ff] text-[#003d9b] group-hover:scale-110 transition-transform">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#051a3e] tracking-tight">{totalProjects}</div>
          <div className="text-xs text-[#434654] mt-2 flex items-center gap-1">
            <span className="text-[#0058b6] font-bold bg-[#e9edff] px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> {activeProjectsCount}
            </span>
            <span>{isVi ? 'đang chạy' : 'active'}</span>
          </div>
        </div>

        {/* Metric 2: Active Projects */}
        <div className="bg-white border border-[#c3c6d6]/60 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#0052cc]/50 transition-all group">
          <div className="flex justify-between items-center text-[#434654] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737685]">
              {isVi ? 'Dự án Đang chạy' : 'Active Projects'}
            </span>
            <div className="p-2 rounded-xl bg-[#f1f3ff] text-orange-600 group-hover:scale-110 transition-transform">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#051a3e] tracking-tight">{activeProjectsCount}</div>
          <div className="text-xs text-[#434654] mt-2">
            {isVi ? 'Tất cả các sprint đang hoạt động' : 'Active sprints in progress'}
          </div>
        </div>

        {/* Metric 3: At Risk / Attention */}
        <div className="bg-white border border-[#c3c6d6]/60 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#ba1a1a]/50 transition-all group">
          <div className="flex justify-between items-center text-[#434654] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ba1a1a]">
              {isVi ? 'Dự án Cần chú ý' : 'Needs Attention'}
            </span>
            <div className="p-2 rounded-xl bg-red-50 text-[#ba1a1a] group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#ba1a1a] tracking-tight">{atRiskCount}</div>
          <div className="text-xs text-[#434654] mt-2">
            {isVi ? 'Tiến độ dưới kỳ vọng' : 'Milestones behind schedule'}
          </div>
        </div>

        {/* Metric 4: Average Progress */}
        <div className="bg-white border border-[#c3c6d6]/60 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#0052cc]/50 transition-all group">
          <div className="flex justify-between items-center text-[#434654] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#737685]">
              {isVi ? 'Tiến độ trung bình' : 'Avg Progress'}
            </span>
            <div className="p-2 rounded-xl bg-[#f1f3ff] text-[#0052cc] group-hover:scale-110 transition-transform">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#051a3e] tracking-tight">
            {avgProgress}%
          </div>
          <div className="text-xs text-[#434654] mt-2">
            {isVi ? 'Tỉ lệ hoàn thành mục tiêu' : 'Milestone completion rate'}
          </div>
        </div>
      </section>

      {/* Main & Side 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column: Projects Table (2/3 width) */}
        <div className="lg:col-span-2 flex flex-col">
          <div className="bg-white border border-[#c3c6d6]/60 rounded-3xl shadow-xs overflow-hidden flex flex-col h-full">
            <div className="p-5 border-b border-[#c3c6d6]/60 flex justify-between items-center bg-[#faf9ff]">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#051a3e]">
                  {isVi ? 'Danh sách Dự án' : 'Project Overview'}
                </h2>
                <span className="bg-[#e9edff] text-[#003d9b] text-xs font-bold px-2 py-0.5 rounded-full">
                  {displayProjects.length}
                </span>
              </div>

              <button 
                onClick={() => setFilterActive(!filterActive)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors flex items-center gap-1.5 cursor-pointer ${
                  filterActive 
                    ? 'bg-[#0052cc] text-white border-[#0052cc]' 
                    : 'text-[#535f73] border-[#c3c6d6] hover:bg-[#f1f3ff] hover:text-[#003d9b]'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>{filterActive ? (isVi ? 'Đang lọc: Đang chạy' : 'Filtering: Active') : (isVi ? 'Lọc' : 'Filter')}</span>
              </button>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-[#c3c6d6]/60 bg-[#f1f3ff] text-[#434654] text-xs font-bold uppercase tracking-wider">
                    <th className="py-3.5 px-4">{isVi ? 'Tên Dự án' : 'Project Name'}</th>
                    <th className="py-3.5 px-4">{isVi ? 'Chủ sở hữu' : 'Lead'}</th>
                    <th className="py-3.5 px-4">{isVi ? 'Trạng thái' : 'Status'}</th>
                    <th className="py-3.5 px-4 w-1/4">{isVi ? 'Tiến độ' : 'Progress'}</th>
                    <th className="py-3.5 px-4 text-right">{isVi ? 'Thao tác' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c3c6d6]/40 text-xs">
                  {displayProjects.map((p) => {
                    let statusBadge = (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-[#e1e8ff] text-[#051a3e]">
                        <span className="w-2 h-2 rounded-full bg-[#0058b6] mr-1.5" />
                        {isVi ? 'Đang tiến hành' : 'In Progress'}
                      </span>
                    );
                    let barColor = 'bg-[#0052cc]';

                    if (p.status === 'at-risk') {
                      statusBadge = (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-[#ffdad6] text-[#93000a]">
                          <span className="w-2 h-2 rounded-full bg-[#ba1a1a] mr-1.5" />
                          {isVi ? 'Rủi ro' : 'At Risk'}
                        </span>
                      );
                      barColor = 'bg-[#ba1a1a]';
                    } else if (p.status === 'completed') {
                      statusBadge = (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                          {isVi ? 'Hoàn thành' : 'Completed'}
                        </span>
                      );
                      barColor = 'bg-emerald-500';
                    }

                    return (
                      <tr 
                        key={p.id}
                        onClick={() => {
                          onSelectProject(p);
                          onNavigate('kanban');
                        }}
                        className="hover:bg-[#f1f3ff] transition-colors group cursor-pointer"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-9 h-9 rounded-xl text-white flex items-center justify-center font-black text-xs shadow-2xs shrink-0"
                              style={{ backgroundColor: p.bgColor || '#0052cc' }}
                            >
                              {p.code}
                            </div>
                            <div>
                              <span className="font-bold text-sm text-[#051a3e] group-hover:text-[#003d9b] transition-colors block">
                                {p.name}
                              </span>
                              {p.description && (
                                <p className="text-[11px] text-[#737685] line-clamp-1 max-w-xs">{p.description}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                              {(p.lead?.name || 'U').slice(0, 1)}
                            </div>
                            <span className="font-semibold text-[#434654]">{p.lead?.name || 'Owner'}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {statusBadge}
                        </td>
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-bold text-[#434654]">
                              <span>{p.progress || 0}%</span>
                            </div>
                            <div className="w-full h-2 bg-[#f1f3ff] rounded-full overflow-hidden border border-[#c3c6d6]/40">
                              <div 
                                className={`h-full rounded-full ${barColor} transition-all duration-500`}
                                style={{ width: `${p.progress || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                onSelectProject(p);
                                onNavigate('kanban');
                              }}
                              className="p-1.5 bg-[#e9edff] text-[#003d9b] hover:bg-[#d4e0f8] rounded-lg font-bold text-[11px] flex items-center gap-1"
                              title="Kanban"
                            >
                              <span>Kanban</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            {onArchiveProject && p.numericId && p.status === 'active' && (
                              <button
                                onClick={() => onArchiveProject(p.numericId!)}
                                className="p-1.5 text-[#535f73] hover:bg-slate-100 rounded-lg"
                                title={isVi ? 'Lưu trữ dự án' : 'Archive'}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {onDeleteProject && p.numericId && (
                              <button
                                onClick={() => {
                                  if (window.confirm(isVi ? 'Bạn có chắc muốn xóa dự án này?' : 'Delete this project?')) {
                                    onDeleteProject(p.numericId!);
                                  }
                                }}
                                className="p-1.5 text-[#ba1a1a] hover:bg-red-50 rounded-lg"
                                title={isVi ? 'Xóa dự án' : 'Delete'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: System Audit Activity Feed (1/3 width) */}
        <div className="bg-white border border-[#c3c6d6]/60 rounded-3xl p-5 shadow-xs flex flex-col space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#051a3e] flex items-center gap-2">
              <ActivityIcon className="w-4 h-4 text-[#0052cc]" />
              <span>{isVi ? 'Nhật ký Hoạt động' : 'Activity Audit'}</span>
            </h2>
          </div>

          <div className="space-y-3.5 overflow-y-auto max-h-[480px] pr-1">
            {activities.length === 0 ? (
              <p className="text-xs text-[#737685] italic text-center py-6">
                {isVi ? 'Chưa có nhật ký hoạt động nào.' : 'No recent activity.'}
              </p>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="flex gap-3 text-xs">
                  <div className="w-7 h-7 rounded-full bg-[#0052cc] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 shadow-2xs">
                    {(act.user?.name || 'U').slice(0, 1)}
                  </div>
                  <div className="space-y-0.5 flex-1">
                    <p className="text-[#051a3e] leading-snug">
                      <strong className="font-bold">{act.user?.name || 'User'}</strong>{' '}
                      <span className="text-[#576377]">{act.action}</span>{' '}
                      {act.target && <span className="font-mono font-bold text-[#0052cc]">{act.target}</span>}
                    </p>
                    <p className="text-[10px] text-[#737685]">{act.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
