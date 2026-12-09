"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  id,
  email,
  displayName,
}: {
  id: string;
  email: string;
  displayName: string;
}) {
  const [value, setValue] = useState(displayName);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    const { data, error } = await createClient()
      .from("profiles")
      .update({ display_name: value })
      .eq("id", id)
      .select("id");
    setIsLoading(false);
    if (error || !data?.length) {
      toast.error("저장하지 못했습니다.");
      return;
    }
    toast.success("저장했습니다.");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <div className="grid gap-2">
        <Label htmlFor="profile-email">이메일</Label>
        <Input id="profile-email" type="email" value={email} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display-name">표시 이름</Label>
        <Input
          id="display-name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={isLoading} className="self-start">
        {isLoading ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
