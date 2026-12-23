import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/data/profile";
import { getValves } from "@/lib/data/valves";
import { getBranches } from "@/lib/data/branches";
import { isSuperAdmin } from "@/lib/auth";
import ActivityView from "@/components/activity/activity-view";

export default async function ActivityPage() {
  const profile = await getCurrentProfile();
  if (!isSuperAdmin(profile?.employee_code)) {
    redirect("/valves");
  }

  const [valves, branches] = await Promise.all([getValves(), getBranches()]);

  const rows = branches
    .map((branch) => {
      const branchValves = valves.filter((v) => v.branch_id === branch.id);
      const edited = branchValves.filter(
        (v) => new Date(v.updated_at).getTime() - new Date(v.created_at).getTime() > 1000
      );
      const lastUpdatedAt = branchValves.reduce<string | null>((latest, v) => {
        if (!latest || new Date(v.updated_at) > new Date(latest)) return v.updated_at;
        return latest;
      }, null);

      return {
        id: branch.id,
        name: branch.name,
        total: branchValves.length,
        editedCount: edited.length,
        lastUpdatedAt,
      };
    })
    .sort((a, b) => {
      if (a.editedCount === 0 && b.editedCount !== 0) return -1;
      if (a.editedCount !== 0 && b.editedCount === 0) return 1;
      if (!a.lastUpdatedAt && !b.lastUpdatedAt) return 0;
      if (!a.lastUpdatedAt) return -1;
      if (!b.lastUpdatedAt) return 1;
      return new Date(a.lastUpdatedAt).getTime() - new Date(b.lastUpdatedAt).getTime();
    });

  return <ActivityView rows={rows} />;
}
