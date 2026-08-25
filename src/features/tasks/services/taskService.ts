import { api } from '../../../shared/services/api';
export const taskService = {
  list: api.tasks,
  get: api.taskDetail,
  create: api.createTask,
  update: api.updateTask,
  assign: api.assignTask,
  changeStatus: api.changeTaskStatus,
  reorder: api.reorderTasks,
  delete: api.deleteTask,
  activities: api.taskActivities,
};
