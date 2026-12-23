import CardHeader from "@/components/ui/card-header";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<typeof CardHeader> & {
  children: React.ReactNode;
  className?: string;
};

/** การ์ดเนื้อหาพร้อมหัวการ์ด ใช้ร่วมกันทุกหัวข้อ */
export default function Panel({ children, className, ...header }: Props) {
  return (
    <section className={cn("overflow-hidden rounded-2xl border border-border bg-surface shadow-sm", className)}>
      <CardHeader {...header} />
      {children}
    </section>
  );
}
