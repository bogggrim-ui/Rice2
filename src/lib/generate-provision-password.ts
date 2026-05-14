/**
 * Random password that satisfies {@link passwordSchema} (≥8, upper, lower, digit, special).
 * Used when admin/agency auto-generates credentials for new accounts.
 */
export function generateProvisionPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const nums = "23456789";
  const sym = "!@#$%^&*";
  let s = "";
  s += upper[Math.floor(Math.random() * upper.length)];
  s += lower[Math.floor(Math.random() * lower.length)];
  s += nums[Math.floor(Math.random() * nums.length)];
  s += sym[Math.floor(Math.random() * sym.length)];
  const pool = upper + lower + nums + sym;
  while (s.length < 14) {
    s += pool[Math.floor(Math.random() * pool.length)];
  }
  return s
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
}
