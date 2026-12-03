import { auth } from "@/lib/auth";
import { loadSettings } from "@/features/settings/service";
import SettingsForm from "@/features/settings/components/SettingsForm";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export default async function SettingsPage() {
  const session = await auth();
  if (!session || Number(session.user?.role)!==1) redirect('/auth/usr-login');
  const settings = await loadSettings(session);
  return <SettingsForm {...settings}/>;
}
