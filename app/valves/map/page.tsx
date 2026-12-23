import { getValves } from "@/lib/data/valves";
import { getBranches } from "@/lib/data/branches";
import { getLatestInspections } from "@/lib/data/pm-history";
import MapView from "@/components/map/map-view";

type Props = {
  searchParams: Promise<{ valve?: string }>;
};

export default async function ValveMapPage({ searchParams }: Props) {
  const { valve } = await searchParams;
  const [valves, branches, lastInspected] = await Promise.all([getValves(), getBranches(), getLatestInspections()]);

  return <MapView valves={valves} branches={branches} lastInspected={lastInspected} focusValveId={valve ?? null} />;
}
