import { api } from '../../../shared/services/api';
export const dashboardService = {
  getProjects: api.projects,
  getTaskSummary: api.projectTaskSummary,
  getActivities: api.projectActivities,
  getMyActivities: api.myActivities,
};
