export const env = {
  API_URL: importMetaEnv('VITE_API_URL', 'http://localhost:3000'),
  apiBaseUrl: importMetaEnv('VITE_API_URL', 'http://localhost:3000'),
  APP_NAME: importMetaEnv('VITE_APP_NAME', 'Aurora ProjectFlow'),
  googleClientId: importMetaEnv('VITE_GOOGLE_CLIENT_ID', ''),
  MOCK_FALLBACK: importMetaEnv('VITE_ENABLE_MOCK_FALLBACK', 'true') === 'true',
};

function importMetaEnv(key: string, fallback: string): string {
  try {
    return (import.meta as any).env?.[key] || fallback;
  } catch {
    return fallback;
  }
}
