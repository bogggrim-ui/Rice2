import { auth } from "@/infrastructure/auth/auth";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/admin/SettingsClient";
import { getGlobalSettings, getRecentSettingAudits } from "@/app/actions/settings";

export default async function AdminSettingsPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");

  const [initialSettings, recentAudits] = await Promise.all([
    getGlobalSettings(),
    getRecentSettingAudits()
  ]);

  // Pass current user ID to settings for audit label "You"
  const settingsWithContext = {
    ...initialSettings,
    currentUserId: session.user.id
  };

  return (
    <SettingsClient 
      initialSettings={settingsWithContext} 
      recentAudits={recentAudits} 
    />
  );
}


