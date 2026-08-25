import { api } from '../../../shared/services/api';
export const projectService = {
  list: api.projects,
  get: api.projectDetail,
  create: api.createProject,
  update: api.updateProject,
  archive: api.archiveProject,
  complete: api.completeProject,
  delete: api.deleteProject,
};
