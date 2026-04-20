"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function ReferralTracker() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get("ref");

  useEffect(() => {
    if (refCode) {
      // Persist referral code in local storage for session-wide attribution
      localStorage.setItem("rice_referral_code", refCode);
      console.log(`[ReferralTracker] Attribution captured: ${refCode}`);
      
      // Opt-in: Cookies for server-side access if needed later
      document.cookie = `rice_ref=${refCode}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax`;
    }
  }, [refCode]);

  return null;
}
