import { auth } from "@/lib/auth";
import { loadSettings } from "@/features/settings/service";
import SettingsForm from "@/features/settings/components/SettingsForm";
import SettingsError from "@/features/settings/components/SettingsError";

export const dynamic = "force-dynamic";
export default async function SettingsPage() {
  let settings;
  try { settings = await loadSettings(await auth()); }
  catch (error) { console.error("Settings page:", error.message); settings = {error:"Unable to load settings. Please try again."}; }
  if (settings.error) return <SettingsError message={settings.error}/>;
  return <SettingsForm {...settings}/>;
}
