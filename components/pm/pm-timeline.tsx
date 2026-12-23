import { Wrench } from "lucide-react";

import Panel from "@/components/ui/panel";
import { PMRecord } from "@/types";
import { PM_TYPE_STYLES, PM_TYPE_DOT } from "@/lib/pm-type";
import { formatThaiDate } from "@/lib/format";
import { cn } from "@/lib/utils";

type Props = {
  records: PMRecord[];
};

export default function PMTimeline({ records }: Props) {
  return (
    <Panel icon={Wrench} color="warning" title="ประวัติ PM" subtitle={`${records.length} รายการ`}>
      <div className="p-4.5">

      {records.length === 0 ? (
        <p className="text-sm text-muted-foreground">ยังไม่มีบันทึก PM สำหรับวาล์วนี้</p>
      ) : (
        <div className="flex flex-col">
          {records.map((record, index) => (
            <div key={record.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className={cn("h-3 w-3 shrink-0 rounded-full", PM_TYPE_DOT[record.pm_type])} />
                {index !== records.length - 1 && (
                  <span className="my-1 w-px flex-1 bg-border" />
                )}
              </div>

              <div className="pb-6 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {formatThaiDate(record.performed_at)}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      PM_TYPE_STYLES[record.pm_type]
                    )}
                  >
                    {record.pm_type}
                  </span>
                </div>

                <div className="mt-1 text-sm font-medium text-foreground">
                  {record.title}
                </div>

                {record.description && (
                  <p className="mt-1 text-xs text-muted-foreground">{record.description}</p>
                )}

                {(record.photo_before_url || record.photo_after_url) && (
                  <div className="mt-2.5 flex gap-3">
                    {record.photo_before_url && (
                      <PhotoThumb url={record.photo_before_url} label="ก่อนทำ" />
                    )}
                    {record.photo_after_url && (
                      <PhotoThumb url={record.photo_after_url} label="หลังทำ" />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      </div>
    </Panel>
  );
}

function PhotoThumb({ url, label }: { url: string; label: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={label}
        className="h-20 w-28 rounded-lg border border-border object-cover"
      />
      <span className="mt-1 block text-center text-[10px] text-muted-foreground">
        {label}
      </span>
    </a>
  );
}
