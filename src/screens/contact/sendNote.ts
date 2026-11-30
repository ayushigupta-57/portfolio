import { SUPABASE_ANON_KEY, SUPABASE_URL } from "../../config";

/** email may be empty: it is optional. */
export type Note = { name: string; email: string; message: string };

export const notesEnabled = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Adds a note to the private `notes` table. Visitors can write but never read. */
export async function sendNote(note: Note): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/notes`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      name: note.name.trim().slice(0, 100),
      email: note.email.trim().slice(0, 200) || null,
      message: note.message.trim().slice(0, 2000),
    }),
  });
  if (!res.ok) throw new Error(`Note not sent (${res.status})`);
}

/**
 * Uploads a sandpit drawing as a JPEG file to the private Storage bucket
 * `drawings`, so it can be previewed in the Supabase dashboard (Storage → drawings).
 * Visitors can upload but never list, read or overwrite.
 */
export async function sendDrawing(image: Blob): Promise<void> {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const name = `${stamp}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/drawings/${name}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "image/jpeg",
      "x-upsert": "false",
    },
    body: image,
  });
  if (!res.ok) throw new Error(`Drawing not sent (${res.status})`);
}
