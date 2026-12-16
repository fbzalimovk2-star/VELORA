// Vercel deployments always use isolated, browser-local data.
export const demoMode =
  Boolean(process.env.VERCEL) ||
  (process.env.VELORA_MODE
    ? process.env.VELORA_MODE !== "supabase"
    : process.env.NODE_ENV !== "development" ||
      !(process.env.SUPABASE_URL || process.env.SUPABASE_PUBLISHABLE_KEY));
