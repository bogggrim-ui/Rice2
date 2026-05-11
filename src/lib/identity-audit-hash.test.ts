import assert from "node:assert/strict";
import { describe, it, before } from "node:test";

describe("identity-audit-hash", () => {
  let normalizeCccd: (raw: string) => string;
  let computeKycAuditHashes: typeof import("./identity-audit-hash").computeKycAuditHashes;

  before(async () => {
    process.env.AUTH_SECRET = "unit-test-pepper-for-identity-audit-hash";
    const m = await import("./identity-audit-hash");
    normalizeCccd = m.normalizeCccd;
    computeKycAuditHashes = m.computeKycAuditHashes;
  });

  it("normalizeCccd strips non-digits", () => {
    assert.equal(normalizeCccd(" 0123-456-789 "), "0123456789");
  });

  it("computeKycAuditHashes is stable after normalizing formatting", () => {
    const a = computeKycAuditHashes("012345678901", "1234567890");
    const b = computeKycAuditHashes("0123 4567 8901", "12345 67890");
    assert.equal(a.cccdHash, b.cccdHash);
    assert.equal(a.bankHash, b.bankHash);
  });

  it("computeKycAuditHashes differs when CCCD differs", () => {
    const a = computeKycAuditHashes("111111111111", null);
    const b = computeKycAuditHashes("222222222222", null);
    assert.notEqual(a.cccdHash, b.cccdHash);
  });
});
