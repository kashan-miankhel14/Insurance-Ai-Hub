export interface AppConfig {
  VITE_SUPABASE_URL: string;
  VITE_SUPABASE_ANON_KEY: string;
  VITE_APP_NAME?: string;
  VITE_APP_DESCRIPTION?: string;
  VITE_APP_URL?: string;
  VITE_CONTACT_EMAIL?: string;
}

declare global {
  interface Window {
    __APP_CONFIG__?: Partial<AppConfig>;
  }
}

const runtimeConfig = typeof window !== 'undefined' ? window.__APP_CONFIG__ : undefined;

export const appConfig: AppConfig = {
  VITE_SUPABASE_URL: runtimeConfig?.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || '',
  VITE_SUPABASE_ANON_KEY: runtimeConfig?.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  VITE_APP_NAME: runtimeConfig?.VITE_APP_NAME || import.meta.env.VITE_APP_NAME,
  VITE_APP_DESCRIPTION: runtimeConfig?.VITE_APP_DESCRIPTION || import.meta.env.VITE_APP_DESCRIPTION,
  VITE_APP_URL: runtimeConfig?.VITE_APP_URL || import.meta.env.VITE_APP_URL,
  VITE_CONTACT_EMAIL: runtimeConfig?.VITE_CONTACT_EMAIL || import.meta.env.VITE_CONTACT_EMAIL,
};
