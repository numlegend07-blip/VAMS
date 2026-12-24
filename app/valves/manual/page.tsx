import { Bell, CirclePlus, ListTree, LogIn, Palette } from "lucide-react";

import IconTile, { type Tone } from "@/components/ui/icon-tile";
import PageBanner from "@/components/ui/page-banner";
import Panel from "@/components/ui/panel";
import { GaugeIcon, HistoryIcon, ManualIcon, MapIcon, PmIcon, ReportIcon, ValveIcon } from "@/components/ui/vams-icons";

type Section = {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  /** สีเดียวกับเมนูของหัวข้อนั้น */
  tone: Tone;
  items: string[];
};

const SECTIONS: Section[] = [
  {
    id: "login",
    icon: LogIn,
    tone: "cyan",
    title: "เข้าสู่ระบบ",
    items: [
      "เข้าใช้ครั้งแรก ใส่รหัสพนักงานทั้งในช่องรหัสพนักงานและรหัสผ่าน (ไม่ใช่รหัสผ่านเว็บ กปภ. เดิม)",
      "ถ้ารหัสพนักงานมี 5 หลัก ให้เติม 0 ข้างหน้าเป็น 6 หลักในช่องรหัสผ่าน เช่น 18644 ใช้ 018644",
      "จากนั้นระบบจะให้ตั้งรหัสผ่านใหม่อย่างน้อย 8 ตัว เปลี่ยนภายหลังได้ที่ไอคอนกุญแจมุมขวาบน",
      "ลืมรหัสผ่าน ให้แจ้งผู้ดูแลระบบเพื่อรีเซ็ต",
      "กดออกจากระบบได้ที่ไอคอนลูกศรมุมขวาบน",
    ],
  },
  {
    id: "status",
    icon: Palette,
    tone: "emerald",
    title: "ความหมายของสถานะวาล์ว",
    items: [
      "ใช้งานปกติ: วาล์วทำงานตามปกติ",
      "ไม่ได้ใช้งาน: วาล์วไม่ได้ถูกใช้งาน ต้องระบุเหตุผลเสมอ เช่น ปิดปรับปรุงพื้นที่",
      "ชำรุด: วาล์วเสียและต้องซ่อม ระบบจะนับเป็นชำรุดแยกจากไม่ได้ใช้งาน",
    ],
  },
  {
    id: "dashboard",
    icon: GaugeIcon,
    tone: "blue",
    title: "แดชบอร์ด",
    items: [
      "ดูภาพรวมจำนวนวาล์วทั้งหมด ใช้งาน ไม่ได้ใช้งาน และชำรุด",
      "กดที่การ์ดสรุป กราฟความพร้อมใช้งาน หรือแถวในกราฟองค์ประกอบ เพื่อเปิดตารางละเอียดที่กรองตามนั้น",
      "เลือกสาขาจากรายการด้านบน หรือกดแถวในกราฟเปรียบเทียบรายสาขา เพื่อดูเฉพาะสาขานั้น",
      "แท็บตารางละเอียด ค้นหาจากรหัส สาขา หรือยี่ห้อ และกรองสถานะได้ แสดงหน้าละ 20 รายการ",
      "ตารางมีคอลัมน์เหตุผลที่ไม่ได้ใช้งาน/ชำรุด กดแถวเพื่อเปิดรายละเอียดวาล์ว",
    ],
  },
  {
    id: "add",
    icon: CirclePlus,
    tone: "cyan",
    title: "เพิ่มจุดติดตั้งวาล์วใหม่",
    items: [
      "กดปุ่มเพิ่มจุดติดตั้ง (มีทั้งที่แดชบอร์ดและหน้าแผนที่)",
      "กรอกช่องที่มีเครื่องหมาย * ให้ครบ ได้แก่ รหัสวาล์ว ชื่อจุดติดตั้ง สาขา ชนิด และยี่ห้อ",
      "กดใช้ตำแหน่งปัจจุบันเพื่อใส่พิกัดให้อัตโนมัติ (ต้องอนุญาตการเข้าถึงตำแหน่งในเบราว์เซอร์)",
      "เลือกสถานะ ถ้าเลือกไม่ได้ใช้งานต้องกรอกเหตุผล ถ้าเลือกชำรุดจะเพิ่มคำว่า ชำรุด นำหน้าเหตุผลให้อัตโนมัติ",
    ],
  },
  {
    id: "map",
    icon: MapIcon,
    tone: "pink",
    title: "แผนที่จุดติดตั้ง",
    items: [
      "กดหมุดแล้วกดปุ่ม Google Maps เพื่อดูตำแหน่งจริงหรือนำทาง และสลับแผนที่ถนน/ดาวเทียมได้ที่มุมขวาบน",
      "หมุดสีแสดงสถานะ: เขียว = ใช้งานปกติ, ม่วง = ไม่ได้ใช้งาน, แดง = ชำรุด",
      "กดหมุดเพื่อดูข้อมูลวาล์ว สถานะ เหตุผล และรูปภาพ",
      "ในกล่องข้อมูลมีปุ่มเพิ่มรูปภาพ (จุดละไม่เกิน 4 รูป) และลบรูปภาพ วันตรวจล่าสุดดึงจากบันทึก PM",
      "แก้ไขพิกัด: กดปุ่มแก้ไขพิกัดแล้วลากหมุดไปยังตำแหน่งที่ถูกต้อง ระบบจะเปิดกล่องให้ยืนยันก่อนบันทึกทุกครั้ง กดยกเลิกเพื่อย้อนกลับ",
      "กรองดูเฉพาะสาขาได้จากตัวเลือกสาขาด้านบน",
    ],
  },
  {
    id: "detail",
    icon: ValveIcon,
    tone: "blue",
    title: "รายละเอียดวาล์ว",
    items: [
      "เปิดได้จากการกดแถวในตารางละเอียดหรือรายการวาล์วที่ต้องดูแลบนแดชบอร์ด หรือกดหมุดบนแผนที่",
      "แก้ไขข้อมูล: แก้รหัส ชื่อจุดติดตั้ง สาขา สเปก พิกัด สถานะ เหตุผล และรูปภาพ แล้วกดบันทึก",
      "แผนที่: เปิดแผนที่และซูมไปที่จุดนั้น (ถ้าไม่มีพิกัดจะแจ้งเตือน) และเปิดใน Google Maps ได้จากการ์ดตำแหน่งติดตั้ง",
      "ประวัติ PM: เลื่อนไปยังประวัติการบำรุงรักษาของจุดนี้ ถ้ายังไม่มีบันทึกจะแจ้งว่าไม่มีข้อมูล",
      "รูปภาพ: เปิดดูรูปวาล์ว ถ้ายังไม่มีรูปจะแจ้งว่าไม่มีข้อมูล",
    ],
  },
  {
    id: "pm",
    icon: PmIcon,
    tone: "amber",
    title: "บันทึกซ่อมบำรุง (PM)",
    items: [
      "พิมพ์ชื่อจุดติดตั้ง รหัสวาล์ว หรือสาขา แล้วเลือกจากรายการ รหัสวาล์วและสาขาจะขึ้นให้อัตโนมัติ",
      "กล่อง \"ถึงกำหนดบำรุง\" กดที่จุดเพื่อเลือกลงฟอร์มได้ทันที บัญชีสาขาจะเห็นเฉพาะจุดของสาขาตัวเอง",
      "กรอกวันที่ตรวจสอบ ประเภทงาน และสถานะวาล์วหลังการตรวจ",
      "ถ้าสถานะเป็นไม่ได้ใช้งาน ต้องกรอกเหตุผล",
      "ค่าความดันกรอกได้เฉพาะประเภทงาน ปรับตั้งค่า",
      "กำหนดบำรุงครั้งต่อไปจะคำนวณให้อัตโนมัติ (ค่าเริ่มต้น 30 วัน) กดปุ่มช่วงเวลาอื่น หรือเลือกวันที่เองได้",
      "แนบรูปก่อนและหลังดำเนินการได้ แล้วกดบันทึกข้อมูล",
    ],
  },
  {
    id: "history",
    icon: HistoryIcon,
    tone: "violet",
    title: "ประวัติการบำรุงรักษา",
    items: [
      "ดูบันทึก PM ทั้งหมดของทุกจุดติดตั้ง",
      "กดดูรายละเอียด แก้ไข หรือลบบันทึกได้จากปุ่มท้ายแต่ละรายการ",
      "ค้นหาและกรองตามสาขา สถานะ และประเภทงานได้ แสดงหน้าละ 20 รายการ",
    ],
  },
  {
    id: "reports",
    icon: ReportIcon,
    tone: "emerald",
    title: "รายงาน",
    items: [
      "รายงานสรุปสถานะวาล์วแยกตามสาขา พร้อมแถวรวมทั้งเขต",
      "ส่งออกเป็นไฟล์ Excel ด้วยปุ่มส่งออก Excel",
      "พิมพ์หรือบันทึกเป็น PDF ด้วยปุ่มพิมพ์ แล้วเลือกบันทึกเป็น PDF ในหน้าต่างพิมพ์",
    ],
  },
  {
    id: "alerts",
    icon: Bell,
    tone: "red",
    title: "การแจ้งเตือน",
    items: [
      "ไอคอนกระดิ่งมุมขวาบนแสดงจุดติดตั้งที่ถึงกำหนดบำรุงหรือเลยกำหนดแล้ว กดเพื่อดูรายการ",
    ],
  },
];

export default function ManualPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      <PageBanner icon={ManualIcon} tone="indigo" title="คู่มือการใช้งาน" subtitle="วิธีใช้งานระบบ VAMS ตามแต่ละเมนู" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <nav aria-label="สารบัญ" className="lg:sticky lg:top-20">
          <Panel icon={ListTree} title="สารบัญ">
            <ul className="flex flex-wrap gap-1.5 p-3 lg:flex-col lg:gap-0.5">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-primary-subtle hover:text-primary lg:border-0"
                  >
                    <IconTile icon={section.icon} tone={section.tone} className="h-7 w-7 rounded-lg" iconClassName="h-4 w-4" />
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </Panel>
        </nav>

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
          {SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-20 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm target:ring-4 target:ring-primary-subtle"
            >
              <div className="flex items-center gap-3 border-b border-border px-4.5 py-3.5">
                <IconTile icon={section.icon} tone={section.tone} iconClassName="h-5 w-5" />
                <h2 className="text-sm font-extrabold text-foreground">{section.title}</h2>
              </div>
              <ol className="flex flex-col gap-3 p-4.5 text-[13px] leading-relaxed text-foreground">
                {section.items.map((item, i) => (
                  <li key={item} className="flex gap-3">
                    <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-[11px] font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
