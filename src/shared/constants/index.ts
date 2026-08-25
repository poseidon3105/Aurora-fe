export * from './roles';

export const APP_CONFIG = {
  DEFAULT_PROJECT_CODE: 'AUR',
  DEFAULT_LANGUAGE: 'vi' as const,
  STORAGE_KEYS: {
    THEME: 'aurora_theme',
    LANGUAGE: 'aurora_lang',
    PROJECTS: 'aurora_projects_cache',
    ISSUES: 'aurora_issues_cache',
  },
};
