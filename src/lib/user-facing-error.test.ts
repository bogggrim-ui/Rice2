import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeUserFacingMessage,
  userFacingErrorFromUnknown,
} from "./user-facing-error";

test("sanitizeUserFacingMessage keeps normal messages", () => {
  assert.equal(
    sanitizeUserFacingMessage("Email đã được sử dụng", "fallback"),
    "Email đã được sử dụng"
  );
});

test("sanitizeUserFacingMessage replaces Next production boilerplate", () => {
  const ugly =
    "An error occurred in the Server Components render. The specific message is omitted";
  assert.equal(
    sanitizeUserFacingMessage(ugly, "Thử lại"),
    "Thử lại"
  );
});

test("userFacingErrorFromUnknown handles non-Error", () => {
  assert.equal(
    userFacingErrorFromUnknown(null, "Mặc định"),
    "Mặc định"
  );
});
