import { api } from '../../../shared/services/api';
export const tagService = { list: api.tags, create: api.createTag, update: api.updateTag, delete: api.deleteTag, assign: api.assignTagToTask, remove: api.removeTagFromTask };
