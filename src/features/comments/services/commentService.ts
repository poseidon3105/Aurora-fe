import { api } from '../../../shared/services/api';
export const commentService = { list: api.comments, create: api.createComment, update: api.updateComment, delete: api.deleteComment };
