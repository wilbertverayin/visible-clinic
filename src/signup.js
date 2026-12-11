import { createClient } from "@supabase/supabase-js";

export const LIMITS = { name: 120, specialty: 120, clinic: 160, phone: 40, email: 254 };
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const UNIQUE_VIOLATION = "23505";

export function validate(values) {
  const clean = {};
  for (const field of Object.keys(LIMITS)) clean[field] = (values[field] ?? "").trim();
  clean.email = clean.email.toLowerCase();

  const errors = {};
  if (!clean.name) errors.name = "Enter your name.";
  if (!EMAIL_PATTERN.test(clean.email)) errors.email = "Enter a valid email address.";
  for (const [field, max] of Object.entries(LIMITS)) {
    if (clean[field].length > max) errors[field] = `Keep this under ${max} characters.`;
  }
  return { clean, errors };
}

export function toRow(clean) {
  return {
    name: clean.name,
    specialty: clean.specialty || null,
    clinic: clean.clinic || null,
    phone: clean.phone || null,
    email: clean.email,
  };
}

export async function joinWaitlist(client, clean) {
  const { error } = await client.from("waitlist_signups").insert(toRow(clean));
  if (error && error.code !== UNIQUE_VIOLATION) throw error;
}

export function createWaitlistClient(env = import.meta.env) {
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key) : null;
}
