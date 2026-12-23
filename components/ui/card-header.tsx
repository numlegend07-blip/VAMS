import IconTile, { type Tone } from "@/components/ui/icon-tile";

const COLOR_TONES = {
  primary: "blue",
  success: "emerald",
  danger: "red",
  warning: "amber",
  purple: "violet",
} as const satisfies Record<string, Tone>;

type Props = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  color?: keyof typeof COLOR_TONES;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export default function CardHeader({ icon, color = "primary", title, subtitle, action }: Props) {
  return (
    <div className="relative flex items-center gap-3 border-b border-border px-4.5 py-3.5 before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-[#0b6fcc] before:via-[#22d3ee] before:to-[#ffc83d]">
      <IconTile icon={icon} tone={COLOR_TONES[color]} iconClassName="h-5 w-5" />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-extrabold text-foreground">{title}</h3>
        {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>

      {action}
    </div>
  );
}
