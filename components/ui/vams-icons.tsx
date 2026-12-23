/** ไอคอนของ VAMS วาดเอง ธีมประปาและวาล์ว : ตัวหลักสีขาว แต้มทอง
 *  ใช้สีพื้นล้วน ไม่ใช้ gradient ใน SVG เพราะไอคอนเดียวกันถูกแสดงหลายที่ในหน้าเดียว (id จะชนกัน) */
type Props = { className?: string; strokeWidth?: number };
export type VamsIcon = (props: Props) => React.ReactNode;

const GOLD = "#ffc83d";
const INK = "#0b3f86";

function Svg({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" fill="none" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {children}
    </svg>
  );
}

/** ตัวประตูน้ำ : ใช้เป็นฐานของไอคอนวาล์วทุกสถานะ */
function ValveShape() {
  return (
    <>
      <rect x="8" y="3" width="16" height="4" rx="2" fill={GOLD} />
      <rect x="14.6" y="6" width="2.8" height="6" fill="#fff" />
      <rect x="2" y="15" width="4.6" height="13" rx="1.6" fill="#fff" />
      <rect x="25.4" y="15" width="4.6" height="13" rx="1.6" fill="#fff" />
      <path d="M6 17.500h4.500L12.500 12h7l2 5.500H26v8h-4.500L19 29.500h-6l-2.500-4H6Z" fill="#fff" />
      <path d="M16 17.500c2 2.500 3.200 4 3.200 5.400a3.200 3.200 0 0 1-6.400 0c0-1.400 1.200-2.900 3.200-5.400Z" fill="#1d7fe0" />
    </>
  );
}

/** ป้ายสถานะมุมขวาล่าง */
function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <>
      <circle cx="24" cy="24" r="7.6" fill={color} stroke="#fff" strokeWidth="1.8" />
      {children}
    </>
  );
}

export const ValveIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <ValveShape />
  </Svg>
);

export const ValveOkIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <ValveShape />
    <Badge color="#059669">
      <path d="M20.500 24.200l2.400 2.400 4.400-4.800" stroke="#fff" strokeWidth="2.4" />
    </Badge>
  </Svg>
);

export const ValveOffIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <ValveShape />
    <Badge color="#6d28d9">
      <path d="M22 21v6M26 21v6" stroke="#fff" strokeWidth="2.4" />
    </Badge>
  </Svg>
);

export const ValveBrokenIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <ValveShape />
    <Badge color="#dc2626">
      <path d="M24 20v4.800M24 28v.100" stroke="#fff" strokeWidth="2.6" />
    </Badge>
  </Svg>
);

/** แดชบอร์ด : เกจวัดแรงดัน */
export const GaugeIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <circle cx="16" cy="15" r="13" fill="#fff" />
    <path d="M7.500 19.500a9.500 9.500 0 0 1 2-11.200" stroke="#0ea968" strokeWidth="2.6" />
    <path d="M12 6.300a9.500 9.500 0 0 1 8 0" stroke={GOLD} strokeWidth="2.6" />
    <path d="M22.500 8.300a9.500 9.500 0 0 1 2 11.200" stroke="#ef4444" strokeWidth="2.6" />
    <path d="M16 15l5-5" stroke={INK} strokeWidth="2.4" />
    <circle cx="16" cy="15" r="2.6" fill={INK} />
    <rect x="11" y="27" width="10" height="4" rx="1.5" fill="#fff" />
  </Svg>
);

/** แผนที่จุดติดตั้ง : แผนที่พับกับหมุด */
export const MapIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <path d="M2.500 11 11 8v18.500l-8.500 3Z" fill="#fff" />
    <path d="M11 8l10 3.500V30l-10-3.500Z" fill="#fff" opacity=".68" />
    <path d="M21 11.500 29.500 8v18.500L21 30Z" fill="#fff" opacity=".92" />
    <path d="M5.500 24c3-5.500 7 .500 11-2.500s5-1 9-6" stroke={INK} strokeWidth="1.6" strokeDasharray="2.500 2.800" />
    <path d="M20 1.500a7 7 0 0 1 7 7c0 4.800-7 11-7 11s-7-6.200-7-11a7 7 0 0 1 7-7Z" fill={GOLD} stroke="#fff" strokeWidth="1.6" />
    <circle cx="20" cy="8.500" r="2.700" fill="#fff" />
  </Svg>
);

/** บันทึก PM : แผ่นบันทึกกับประแจ */
export const PmIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <rect x="3" y="4" width="20" height="26" rx="3" fill="#fff" />
    <rect x="8" y="1.500" width="10" height="5.500" rx="2" fill={GOLD} />
    <path d="M7.500 13h11M7.500 18h7M7.500 23h5" stroke={INK} strokeWidth="2" opacity=".75" />
    <path d="M29.800 15.200a5.600 5.600 0 0 1-7.500 6.700l-6 7.600a2.500 2.500 0 0 1-3.700-3.300l6.900-6.900a5.600 5.600 0 0 1 6.600-7.400l-3.300 3.400.700 3.100 3.100.700Z" fill={GOLD} stroke="#fff" strokeWidth="1.5" />
  </Svg>
);

/** ประวัติการบำรุงรักษา : นาฬิกาย้อนเวลา */
export const HistoryIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <circle cx="17" cy="16" r="10.500" fill="#fff" />
    <path d="M4 16a13 13 0 1 0 4-9.400" stroke="#fff" strokeWidth="2.6" />
    <path d="M3 3.500 4.200 11l7.300-1.200" stroke={GOLD} strokeWidth="2.8" />
    <path d="M17 10v6.500l4.500 2.600" stroke={INK} strokeWidth="2.6" />
  </Svg>
);

/** รายงาน : เอกสารกับกราฟแท่ง */
export const ReportIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <path d="M7 2h13l7 7v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="#fff" />
    <path d="M20 2v4.500A2.500 2.500 0 0 0 22.500 9H27Z" fill={GOLD} />
    <rect x="8.500" y="18" width="4" height="8" rx="1" fill="#1d7fe0" />
    <rect x="14" y="12" width="4" height="14" rx="1" fill="#0ea968" />
    <rect x="19.500" y="15" width="4" height="11" rx="1" fill="#f59e0b" />
  </Svg>
);

/** ติดตามการอัปเดตสาขา : อาคารกับเครื่องหมายถูก */
export const BranchIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <path d="M3 29V11l11-7 11 7v18Z" fill="#fff" />
    <path d="M8 14h4v4H8ZM16 14h4v4h-4ZM8 21h4v4H8Z" fill="#1d7fe0" opacity=".8" />
    <Badge color="#059669">
      <path d="M20.500 24.200l2.400 2.400 4.400-4.800" stroke="#fff" strokeWidth="2.4" />
    </Badge>
  </Svg>
);

/** คู่มือ : หนังสือเปิด */
export const ManualIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    <path d="M2 7c5-2.500 9.500-1.800 14 1.200C20.500 5.200 25 4.500 30 7v19c-5-2-9.500-1.500-14 1.800C11.500 24.500 7 24 2 26Z" fill="#fff" />
    <path d="M16 8.500v18" stroke={INK} strokeWidth="1.6" opacity=".5" />
    <path d="M6 12c2.500-.6 4.500-.4 6.500.6M6 17c2.500-.6 4.500-.4 6.500.6" stroke={INK} strokeWidth="1.8" opacity=".6" />
    <path d="M23 9.500c2 2.600 3.200 4.200 3.200 5.800a3.200 3.200 0 0 1-6.400 0c0-1.600 1.200-3.200 3.200-5.800Z" fill={GOLD} />
  </Svg>
);

/** ตั้งค่า : เฟือง */
export const GearIcon: VamsIcon = ({ className }) => (
  <Svg className={className}>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x="13" y="1.500" width="6" height="8" rx="2" fill="#fff" transform={`rotate(${a} 16 16)`} />
    ))}
    <circle cx="16" cy="16" r="10" fill="#fff" />
    <circle cx="16" cy="16" r="4.500" fill={GOLD} stroke={INK} strokeWidth="1.2" />
  </Svg>
);
