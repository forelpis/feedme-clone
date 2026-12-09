import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/auth/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) redirect("/auth/login?next=/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, display_name")
    .eq("id", userId)
    .single();

  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 pt-12 pb-16">
      <h1 className="mb-6 text-2xl font-semibold">설정</h1>
      <ProfileForm
        id={userId}
        email={profile?.email ?? ""}
        displayName={profile?.display_name ?? ""}
      />
    </main>
  );
}
