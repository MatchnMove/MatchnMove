import assert from "node:assert/strict";
import test from "node:test";
import { contactSchema, moverLoginSchema, quoteSchema } from "../lib/validators";

function messages(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  assert.equal(result.success, false);
  return Object.fromEntries(result.error!.issues.map((issue) => [issue.path.join("."), issue.message]));
}

test("missing fields keep the plain Required message after the Zod 4 upgrade", () => {
  const errors = messages(moverLoginSchema.safeParse({}));
  assert.equal(errors.email, "Required");
  assert.equal(errors.password, "Required");
});

test("built-in length and email messages keep their customer-facing wording", () => {
  const errors = messages(contactSchema.safeParse({ name: "A", email: "not-an-email", message: "short" }));
  assert.equal(errors.name, "String must contain at least 2 character(s)");
  assert.equal(errors.email, "Invalid email");
  assert.equal(errors.message, "String must contain at least 10 character(s)");
});

test("messages written on a schema still win over the shared defaults", () => {
  const errors = messages(moverLoginSchema.safeParse({ email: "", password: "" }));
  assert.equal(errors.email, "Enter a valid email address");
  assert.equal(quoteSchema.safeParse({}).success, false);
});
