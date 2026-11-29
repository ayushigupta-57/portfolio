/**
 * Site settings. Safe to be public.
 *
 * Supabase: the "anon" / "publishable" key is designed to be public; the
 * database only allows visitors to ADD notes (row-level security), never read
 * them. Notes are read in the Supabase dashboard by Ayushi only.
 * Leave both empty to show the email fallback instead of the form.
 */
export const SUPABASE_URL = "https://voizaigmqpxppxvkggek.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_KwNWermRmZtp7YkyMRgX7Q_XxqlqgF5";

export const CONTACT = {
  email: "ayushiguptaa29@gmail.com",
  linkedin: "https://www.linkedin.com/in/ayushig29",
  /** Ayushi to send her Behance URL. */
  behance: "",
};
