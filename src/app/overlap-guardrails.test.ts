import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import path from "node:path";

function read(relativePath: string) {
  return readFileSync(path.resolve(process.cwd(), relativePath), "utf8");
}

describe("overlap guardrails", () => {
  it("defines shared layer tokens and stack helpers in globals", () => {
    const globalsCss = read("src/app/globals.css");

    assert.match(globalsCss, /--z-base:\s*0;/);
    assert.match(globalsCss, /--z-overlay:\s*950;/);
    assert.match(globalsCss, /--z-modal:\s*2000;/);
    assert.match(globalsCss, /\.stack-context\s*\{/);
    assert.match(globalsCss, /\.stack-layer-base\s*\{/);
    assert.match(globalsCss, /\.stack-layer-float\s*\{/);
  });

  it("uses semantic z-index tokens in major overlay containers", () => {
    const createAgencyModal = read("src/components/admin/CreateAgencyModal.tsx");
    const adjustCreditModal = read("src/components/admin/AdjustCreditModal.tsx");
    const agencyLayout = read("src/app/(agency)/layout.tsx");
    const partnerLayout = read("src/app/(partner)/layout.tsx");
    const shell = read("src/components/layout/DashboardLayoutShell.tsx");

    assert.match(createAgencyModal, /zIndex:\s*'var\(--z-modal\)'/);
    assert.match(adjustCreditModal, /zIndex:\s*'var\(--z-modal\)'/);
    assert.match(agencyLayout, /zIndex:\s*'var\(--z-sidebar\)'/);
    assert.match(agencyLayout, /zIndex:\s*'var\(--z-overlay\)'/);
    assert.match(partnerLayout, /zIndex:\s*'var\(--z-sticky\)'/);
    assert.match(shell, /zIndex:\s*'var\(--z-overlay\)'/);
  });
});
