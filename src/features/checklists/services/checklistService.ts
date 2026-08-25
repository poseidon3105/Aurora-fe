import { api } from '../../../shared/services/api';
export const checklistService = {
  list: api.checklists,
  create: api.createChecklist,
  update: api.updateChecklist,
  changeStatus: api.changeChecklistStatus,
  delete: api.deleteChecklist,
};
