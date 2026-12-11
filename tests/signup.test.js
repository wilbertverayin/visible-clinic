import { test } from "node:test";
import assert from "node:assert/strict";
import { LIMITS, createWaitlistClient, joinWaitlist, toRow, validate } from "../src/signup.js";

const valid = { name: " Dr Reyes ", specialty: "", clinic: "", phone: "", email: " Reyes@Clinic.COM " };

test("trims, lowercases the email and accepts a minimal submission", () => {
  const { clean, errors } = validate(valid);
  assert.deepEqual(errors, {});
  assert.equal(clean.name, "Dr Reyes");
  assert.equal(clean.email, "reyes@clinic.com");
});

test("requires a name and a valid email", () => {
  const { errors } = validate({ ...valid, name: "  ", email: "nope" });
  assert.ok(errors.name);
  assert.ok(errors.email);
});

test("rejects values over the database limits", () => {
  for (const field of ["name", "specialty", "clinic", "phone"]) {
    const { errors } = validate({ ...valid, [field]: "a".repeat(LIMITS[field] + 1) });
    assert.ok(errors[field], field);
  }
});

test("empty optional fields become null", () => {
  const row = toRow(validate(valid).clean);
  assert.equal(row.specialty, null);
  assert.equal(row.phone, null);
});

const clientReturning = (error) => ({ from: () => ({ insert: async () => ({ error }) }) });

test("a duplicate email counts as success", async () => {
  await joinWaitlist(clientReturning({ code: "23505" }), validate(valid).clean);
});

test("other database errors are thrown", async () => {
  await assert.rejects(joinWaitlist(clientReturning({ code: "42501" }), validate(valid).clean));
});

test("no client without both env vars", () => {
  assert.equal(createWaitlistClient({ VITE_SUPABASE_URL: "https://x.supabase.co" }), null);
  assert.ok(createWaitlistClient({ VITE_SUPABASE_URL: "https://x.supabase.co", VITE_SUPABASE_ANON_KEY: "k" }));
});
