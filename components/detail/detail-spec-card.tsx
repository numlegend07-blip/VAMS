type Props = {
  title: string;
  value: string;
};

export default function DetailSpecCard({
  title,
  value,
}: Props) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-surface-muted p-3.5">
      <div className="text-xs font-semibold text-muted-foreground">{title}</div>
      <div className="font-display mt-1.5 wrap-break-word text-lg font-bold text-foreground">{value}</div>
    </div>
  );
}
