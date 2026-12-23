import { ChevronDown, Building2 } from "lucide-react";

import AddValveModal from "@/components/map/add-valve-modal";
import { Branch } from "@/types";

type Props = {
  branches: Branch[];
  value: string | "all";
  onChange: (value: string | "all") => void;
  /** ปุ่มเสริมต่อท้ายแถว */
  action?: React.ReactNode;
};

/** ภาพตกแต่งของแบนเนอร์ : วาล์วกับวงแหวนข้อมูลและสายน้ำ */
function BannerArt() {
  return (
    <svg aria-hidden viewBox="0 0 800 200" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full">
      <g transform="translate(690 100)" fill="none" stroke="#8ae8ff">
        <g className="hero-spin">
          <circle r="92" strokeWidth="2" strokeDasharray="70 24 22 24" opacity="0.6" />
        </g>
        <g className="hero-spin-back">
          <circle r="108" strokeWidth="5" strokeDasharray="60 150" strokeLinecap="round" opacity="0.45" />
        </g>
        <circle r="76" fill="#38c8ff" fillOpacity="0.14" stroke="none" />
      </g>

      {/* ท่อและวาล์ว */}
      <g>
        <rect x="560" y="128" width="260" height="30" fill="#9fc4e4" opacity="0.55" />
        <rect x="560" y="133" width="260" height="7" fill="#fff" opacity="0.55" />
        <rect x="628" y="116" width="14" height="54" rx="4" fill="#3b9bf5" />
        <rect x="738" y="116" width="14" height="54" rx="4" fill="#3b9bf5" />
        <path d="M642 124H662L672 104H708L718 124H738V162H716Q706 180 690 180T664 162H642Z" fill="#1f7cf0" stroke="#aee0ff" strokeWidth="2" />
        <circle cx="690" cy="142" r="17" fill="#eaf8ff" />
        <path d="M690 129C690 129 680 141 680 147a10 10 0 0 0 20 0C700 141 690 129 690 129Z" fill="#1768dc" />
        <path d="M675 104L681 74H699L705 104Z" fill="#1f7cf0" stroke="#aee0ff" strokeWidth="2" />
        <rect x="686" y="50" width="8" height="24" fill="#e3f1fb" />
        <ellipse cx="690" cy="50" rx="46" ry="14" fill="none" stroke="#3b9bf5" strokeWidth="9" />
        <path d="M644 50H736M667 38L713 62M713 38L667 62" stroke="#7cc8ff" strokeWidth="4" />
        <circle cx="690" cy="50" r="7" fill="#fff" />
      </g>

      <path d="M0 176C90 156 170 190 280 176S470 156 580 180S720 196 800 170V200H0Z" fill="#38c8ff" opacity="0.28" />
      <path d="M0 188C120 172 220 200 360 188S600 176 800 190V200H0Z" fill="#fff" opacity="0.14" />
    </svg>
  );
}

export default function DashboardTitleBar({ branches, value, onChange, action }: Props) {
  return (
    // ห้ามใส่ z-index / transform / filter ที่กล่องนี้ ไม่งั้นหน้าต่าง "เพิ่มจุดติดตั้ง" ที่อยู่ข้างในจะถูกขังไว้ในแบนเนอร์
    <div className="relative min-h-40 rounded-3xl bg-linear-to-r from-[#02103a] via-[#083a8f] to-[#0b78d0] text-white shadow-lg">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl opacity-40 sm:opacity-100">
        <BannerArt />
      </div>

      <div className="relative flex flex-col gap-4 p-5 sm:p-7">
        <div>
          <h1 className="text-xl font-extrabold leading-tight [text-shadow:0_0_22px_rgb(56_200_255/0.65)] sm:text-3xl">ภาพรวมข้อมูลวาล์ว</h1>
          <p className="mt-1 text-xs font-semibold text-cyan-200 sm:text-sm">ระบบบริหารจัดการ Control Valve · การประปาส่วนภูมิภาค เขต 10</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <div className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-sky-600">
              <Building2 className="h-4 w-4" strokeWidth={2.25} />
            </div>
            <select
              value={value}
              onChange={(e) => onChange(e.target.value as string | "all")}
              className="appearance-none rounded-lg border border-white/60 bg-white py-2.5 pl-9 pr-8 text-[13px] font-semibold text-slate-800 shadow-md outline-none transition-colors focus:ring-4 focus:ring-cyan-300/50"
            >
              <option value="all">แสดงข้อมูลรวม (กปภ.ข.10)</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={2.25} />
          </div>

          <AddValveModal branches={branches} />
          {action}
        </div>
      </div>
    </div>
  );
}
