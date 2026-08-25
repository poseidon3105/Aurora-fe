import React, { useMemo, useState } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import { useApp } from '../../../app/AppContext';
import { DashboardMetrics, DashboardMetricFilter, ProjectListTable, ActivityFeed } from '../index';

export const DashboardPage: React.FC = () => {
  const {
    projects,
    user,
    searchQuery,
    activities,
    language,
    navigateTo,
    setActiveProject,
    setIsCreateModalOpen,
    setModalDefaultStatus,
    setIsCreateProjectModalOpen,
    handleUpdateProject,
    handleArchiveProject,
    handleDeleteProject,
  } = useApp();

  const isVi = language === 'vi';
  const [metricFilter, setMetricFilter] = useState<DashboardMetricFilter>('all');
  const visibleProjects = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return projects.filter((project) => {
      const matchesSearch = !query || [project.name, project.description, project.lead?.name, project.lead?.email].some((value) => value?.toLocaleLowerCase().includes(query));
      const status = String(project.status).toLowerCase();
      const matchesMetric = metricFilter === 'all' || metricFilter === 'progress' || status === metricFilter;
      return matchesSearch && matchesMetric;
    });
  }, [projects, searchQuery, metricFilter]);

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs font-medium text-[#434654]">
        <button
          onClick={() => navigateTo('dashboard')}
          className="hover:text-[#003d9b] transition-colors cursor-pointer"
        >
          {isVi ? 'Trang chủ' : 'Home'}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#737685]" />
        <span className="text-[#051a3e] font-semibold">
          {isVi ? 'Bảng điều khiển Dự án' : 'Projects Dashboard'}
        </span>
      </div>

      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-[#c3c6d6]/60 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-[#051a3e] tracking-tight">
            {isVi ? 'Tổng quan Dự án' : 'Project Overview'}
          </h1>
          <p className="text-xs text-[#576377] mt-1">
            {isVi
              ? 'Theo dõi tiến độ, quản lý sprint và phối hợp nhóm.'
              : 'Track progress, manage sprints, and coordinate your team.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setModalDefaultStatus('todo');
              setIsCreateModalOpen(true);
            }}
            className="px-4 py-2 bg-[#e9edff] text-[#003d9b] hover:bg-[#d4e0f8] font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            {isVi ? 'Tạo công việc' : 'Create Task'}
          </button>
          <button
            onClick={() => setIsCreateProjectModalOpen(true)}
            className="px-4 py-2 bg-[#003d9b] hover:bg-[#0052cc] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{isVi ? 'Tạo dự án mới' : 'New Project'}</span>
          </button>
        </div>
      </header>

      <DashboardMetrics projects={projects} language={language} activeFilter={metricFilter} onSelectFilter={setMetricFilter} />

      <div className="grid grid-cols-1 items-start xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ProjectListTable
            projects={visibleProjects}
            language={language}
            onSelectProject={setActiveProject}
            onNavigate={navigateTo}
            onUpdateProject={handleUpdateProject}
            onArchiveProject={handleArchiveProject}
            onDeleteProject={handleDeleteProject}
          />
        </div>
        <ActivityFeed activities={activities} language={language} currentUserId={user.id} />
      </div>
    </div>
  );
};


