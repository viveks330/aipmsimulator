/**
 * Name of the Supabase edge function the app talks to. Defaults to "chat";
 * set VITE_CHAT_FUNCTION (e.g. in .env.local) to point local dev at a test copy.
 */
export const CHAT_FUNCTION: string = import.meta.env.VITE_CHAT_FUNCTION || "chat";
