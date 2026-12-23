import { getValves } from "@/lib/data/valves";
import { getBranches } from "@/lib/data/branches";
import { getAllPMHistory, getDueValves, getPMStats } from "@/lib/data/pm-history";
import { getCurrentProfile } from "@/lib/data/profile";
import PMRecordForm from "@/components/pm/pm-record-form";

export default async function PMRecordPage() {
  const [valves, branches, stats, profile, latest, dueValves] = await Promise.all([
    getValves(),
    getBranches(),
    getPMStats(),
    getCurrentProfile(),
    getAllPMHistory(1),
    getDueValves(),
  ]);

  return (
    <div className="mx-auto max-w-7xl">
      <PMRecordForm valves={valves} branches={branches} stats={stats} profile={profile} latest={latest[0] ?? null} dueValves={dueValves} />
    </div>
  );
}
