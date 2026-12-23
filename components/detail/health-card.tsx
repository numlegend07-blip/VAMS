import { HeartPulse } from "lucide-react";

import Panel from "@/components/ui/panel";
import { cn } from "@/lib/utils";

type Props = {
  score: number;
};

export default function HealthCard({
  score,
}: Props) {
  const tone =
    score >= 80
      ? { text: "text-success", bar: "bg-success", color: "success" as const }
      : score >= 60
        ? { text: "text-warning", bar: "bg-warning", color: "warning" as const }
        : { text: "text-danger", bar: "bg-danger", color: "danger" as const };

  return (
    <Panel icon={HeartPulse} color={tone.color} title="Health Score" subtitle="ประเมินจากสถานะปัจจุบัน">
      <div className="p-4">
        <span className={cn("font-display text-4xl font-extrabold", tone.text)}>{score}%</span>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${score}%` }} />
        </div>
      </div>
    </Panel>
  );
}
