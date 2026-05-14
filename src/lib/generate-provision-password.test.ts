import test from "node:test";
import assert from "node:assert/strict";
import { passwordSchema } from "@/domain/validation/password";
import { generateProvisionPassword } from "./generate-provision-password";

test("generateProvisionPassword satisfies passwordSchema (sample)", () => {
  for (let i = 0; i < 50; i++) {
    const p = generateProvisionPassword();
    const r = passwordSchema.safeParse(p);
    assert.equal(r.success, true, `failed for "${p}": ${r.success ? "" : JSON.stringify(r.error.errors)}`);
  }
});
