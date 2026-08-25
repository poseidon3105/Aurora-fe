import { api } from '../../../shared/services/api';
export const attachmentService = { list: api.attachments, upload: api.uploadAttachment, download: api.downloadAttachment, delete: api.deleteAttachment };
