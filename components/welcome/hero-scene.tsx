// ภาพหลักของหน้าแรกและหน้าล็อกอิน : เล่าเรื่องระบบด้วยภาพล้วน ไม่มีตัวหนังสือ
// ประตูน้ำตัวใหญ่บนท่อประปา (หัวใจของระบบ) · โรงผลิตน้ำและหอถังสูง · แผนที่พื้นที่พร้อมจุดติดตั้ง
// สัญญาณและวงแหวนข้อมูล (ติดตาม/แจ้งเตือน) · แผงสถิติ · สายน้ำ
// วาดด้วย SVG ล้วน ใช้ viewBox 1600x900 วาล์วอยู่ราวกลางภาพ จอมือถือแนวตั้งจึงยังเห็นวาล์วครบ

const rand = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const n1 = (v: number) => Math.round(v * 10) / 10;

/** พุ่มไม้ : วงกลมสุ่มตำแหน่งคงที่ */
function bush(seed: number, count: number, x0: number, x1: number, y0: number, y1: number, r0: number, r1: number) {
  const r = rand(seed);
  return Array.from({ length: count }, () => ({ x: n1(x0 + r() * (x1 - x0)), y: n1(y0 + r() * (y1 - y0)), r: n1(r0 + r() * (r1 - r0)), t: r() })).sort((a, b) => a.y - b.y);
}

const FAR_TREES = bush(3, 230, -20, 1620, 540, 566, 8, 18);
const LEFT_TREES = bush(11, 46, -20, 150, 540, 600, 14, 30);
const RIGHT_TREES = bush(19, 60, 1060, 1620, 552, 600, 12, 24);

const DROPS = (() => {
  const r = rand(29);
  return Array.from({ length: 70 }, (_, i) => {
    const side = i < 46 ? 0 : 1;
    const a = -Math.PI * (0.08 + r() * 0.84);
    const d = 30 + r() * (side ? 80 : 150);
    return { x: n1((side ? 960 : 552) + Math.cos(a) * d * 1.15), y: n1((side ? 780 : 805) + Math.sin(a) * d), r: n1(1.5 + r() * r() * 7), o: n1(0.45 + r() * 0.55), d: n1(r() * 5) };
  });
})();

const SPARKS = (() => {
  const r = rand(7);
  return Array.from({ length: 90 }, () => ({ x: n1(r() * 1600), y: n1(r() * 430), r: n1(0.6 + r() * 1.6), o: n1(0.15 + r() * 0.6), d: n1(r() * 4) }));
})();

// ---------- แผนที่พื้นที่ (ทรงอย่างย่อเพื่อการตกแต่ง ไม่ใช่เส้นเขตจริง) ----------
const MAP =
  "M1130 169L1145 155L1185 152L1200 116L1235 109L1255 98L1285 76L1300 100L1330 109L1340 133L1370 138L1397 131L1415 157L1440 171L1425 195L1440 212L1410 219L1390 242L1350 252L1345 295L1320 333L1325 366L1300 385L1305 418L1280 432L1250 413L1230 380L1215 366L1222 333L1185 323L1180 290L1195 261L1150 242L1155 209L1125 195Z";
const MAP_LINES = [
  "M1185 152L1215 200L1195 261",
  "M1215 200L1275 185L1285 76",
  "M1275 185L1345 205L1397 131",
  "M1345 205L1350 252",
  "M1275 185L1265 260L1195 261",
  "M1265 260L1320 333",
  "M1265 260L1222 333",
];
const PINS = [
  { x: 1250, y: 150 },
  { x: 1175, y: 196 },
  { x: 1360, y: 176 },
  { x: 1288, y: 282 },
  { x: 1262, y: 352 },
];

const HUD = { x: 840, y: 392 };
// ย่อวาล์วและวงแหวนรอบตัวลงโดยยึดฐานไว้ที่เดิม ให้ด้านบนของภาพมีที่ว่างสำหรับชื่อระบบ
const SHRINK = "translate(840 780) scale(0.86) translate(-840 -780)";

/** ท่อกลมที่โค้งได้ : ซ้อนเส้นจากขอบมืดไปถึงแถบสะท้อนแสง */
function Tube({ d, w }: { d: string; w: number }) {
  const layers: [string, number, number][] = [
    ["#1d3249", 1, 0],
    ["#47627c", 0.9, -1],
    ["#7591a9", 0.72, -5],
    ["#a9c0d2", 0.46, -13],
    ["#e3eff8", 0.19, -23],
    ["#ffffff", 0.06, -27],
  ];
  return (
    <g fill="none">
      {layers.map(([color, k, dy]) => (
        <path key={color} d={d} stroke={color} strokeWidth={n1(w * k)} transform={`translate(0 ${n1((dy * w) / 130)})`} />
      ))}
    </g>
  );
}

/** หน้าแปลนของท่อแนวนอน พร้อมหัวน็อต */
function Flange({ x, y, h, w = 36 }: { x: number; y: number; h: number; w?: number }) {
  const top = y - h / 2;
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} rx="10" fill="url(#hs-blue-v)" />
      <rect x={x + 3} y={top + 5} width="5" height={h - 10} rx="2.5" fill="#8fd0ff" opacity="0.55" />
      <rect x={x + w - 6} y={top + 4} width="4" height={h - 8} rx="2" fill="#021c52" opacity="0.6" />
      {[0.09, 0.27, 0.73, 0.91].map((t) => (
        <g key={t}>
          <rect x={x - 9} y={top + h * t - 9} width="12" height="18" rx="3" fill="url(#hs-bolt)" />
          <rect x={x + w - 3} y={top + h * t - 9} width="12" height="18" rx="3" fill="url(#hs-bolt)" />
        </g>
      ))}
    </g>
  );
}

function Bolt({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y + 5} rx="11" ry="5" fill="#062e75" />
      <path d={`M${x - 9} ${y - 6}h18l3 10h-24Z`} fill="url(#hs-bolt)" />
      <ellipse cx={x} cy={y - 6} rx="9" ry="3.2" fill="#e8f4ff" />
    </g>
  );
}

function Leaf({ x, y, a, s = 1, c = "url(#hs-leaf)" }: { x: number; y: number; a: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d="M0 0C22 -34 70 -40 112 -8C78 30 28 28 0 0Z" fill={c} />
      <path d="M4 0C40 -6 72 -8 104 -8" fill="none" stroke="#d9ffc4" strokeOpacity="0.65" strokeWidth="2" />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#02103a" />
        <stop offset="0.24" stopColor="#06348c" />
        <stop offset="0.44" stopColor="#0f74d6" />
        <stop offset="0.57" stopColor="#8fdcff" />
        <stop offset="0.65" stopColor="#e4f8ff" />
      </linearGradient>
      <radialGradient id="hs-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#d9faff" stopOpacity="0.9" />
        <stop offset="0.35" stopColor="#38c8ff" stopOpacity="0.45" />
        <stop offset="1" stopColor="#38c8ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="hs-shade" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#021642" stopOpacity="0.85" />
        <stop offset="1" stopColor="#021642" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="hs-hill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3d8fd0" />
        <stop offset="1" stopColor="#8cc9ea" />
      </linearGradient>
      <linearGradient id="hs-ground" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2f8f6a" />
        <stop offset="0.35" stopColor="#10607a" />
        <stop offset="1" stopColor="#063a6e" />
      </linearGradient>
      <linearGradient id="hs-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#c3dbee" />
      </linearGradient>
      <linearGradient id="hs-column" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9fbcd4" />
        <stop offset="0.4" stopColor="#ffffff" />
        <stop offset="1" stopColor="#8aa9c4" />
      </linearGradient>
      <linearGradient id="hs-pool" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8fe6f2" />
        <stop offset="0.45" stopColor="#1f9ec9" />
        <stop offset="1" stopColor="#0a5a93" />
      </linearGradient>

      {/* โลหะทาสีน้ำเงิน : แนวตั้งสำหรับทรงกระบอกนอน แนวนอนสำหรับทรงกระบอกตั้ง */}
      <linearGradient id="hs-blue-v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a3a96" />
        <stop offset="0.2" stopColor="#5cb4ff" />
        <stop offset="0.34" stopColor="#1f7cf0" />
        <stop offset="0.7" stopColor="#0c4cc0" />
        <stop offset="1" stopColor="#03205e" />
      </linearGradient>
      <linearGradient id="hs-blue-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#04256b" />
        <stop offset="0.2" stopColor="#1566dc" />
        <stop offset="0.34" stopColor="#6cc0ff" />
        <stop offset="0.48" stopColor="#1f7cf0" />
        <stop offset="0.8" stopColor="#0a44ae" />
        <stop offset="1" stopColor="#03205e" />
      </linearGradient>
      <radialGradient id="hs-body" cx="0.36" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#8fd2ff" />
        <stop offset="0.25" stopColor="#2a8cf6" />
        <stop offset="0.65" stopColor="#0b4cc0" />
        <stop offset="1" stopColor="#03205e" />
      </radialGradient>
      <linearGradient id="hs-bolt" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4fbff" />
        <stop offset="0.5" stopColor="#8fb0cc" />
        <stop offset="1" stopColor="#3f5f80" />
      </linearGradient>
      <linearGradient id="hs-stem" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#56728c" />
        <stop offset="0.38" stopColor="#ffffff" />
        <stop offset="0.7" stopColor="#a5bdd2" />
        <stop offset="1" stopColor="#41597a" />
      </linearGradient>
      <linearGradient id="hs-wheel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7cc8ff" />
        <stop offset="0.45" stopColor="#1768dc" />
        <stop offset="1" stopColor="#04256b" />
      </linearGradient>

      <linearGradient id="hs-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6fd8ff" stopOpacity="0.92" />
        <stop offset="0.35" stopColor="#0f7fd8" />
        <stop offset="1" stopColor="#02246a" />
      </linearGradient>
      <linearGradient id="hs-holo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4fd8ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#0a63d6" stopOpacity="0.4" />
      </linearGradient>
      <linearGradient id="hs-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b6f06a" />
        <stop offset="1" stopColor="#1c7a2e" />
      </linearGradient>
      <pattern id="hs-hex" width="52" height="90" patternUnits="userSpaceOnUse">
        <path d="M26 0L52 15V45L26 60L0 45V15ZM26 60V90" fill="none" stroke="#7fe0ff" strokeWidth="1" />
      </pattern>
      <linearGradient id="hs-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id="hs-hexmask">
        <rect width="1600" height="430" fill="url(#hs-fade)" />
      </mask>
    </defs>
  );
}

/** ฉากหลัง : ท้องฟ้า ลายเทคโนโลยี ภูเขา โรงผลิตน้ำ หอถังสูง และบ่อตกตะกอน */
function Backdrop() {
  return (
    <g>
      <rect width="1600" height="900" fill="url(#hs-sky)" />
      <rect width="1600" height="430" fill="url(#hs-hex)" opacity="0.13" mask="url(#hs-hexmask)" />
      {SPARKS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#cdf3ff" opacity={s.o} className={i % 4 === 0 ? "scene-blink" : undefined} style={i % 4 === 0 ? { animationDelay: `${s.d}s` } : undefined} />
      ))}

      {/* เส้นโค้งความเร็วแบบสายข้อมูล */}
      <g fill="none" stroke="#7fe6ff" strokeLinecap="round">
        <path d="M-40 420C260 250 520 250 760 130S1240 -10 1650 70" strokeWidth="3" opacity="0.28" />
        <path d="M-40 446C280 290 540 290 790 170S1250 30 1650 110" strokeWidth="1.2" opacity="0.4" />
        <path d="M-40 420C260 250 520 250 760 130S1240 -10 1650 70" pathLength="100" strokeWidth="5" className="scene-pulse" />
      </g>

      {/* ลายวงจรแบบในโลโก้ */}
      <g fill="none" stroke="#8ae4ff" strokeWidth="2" opacity="0.5">
        <path d="M1600 210H1530L1495 245V330M1600 300H1555L1530 325V420H1500M1600 130H1545L1515 100H1470" />
        <path d="M0 330H55L85 360V440M0 390H35L60 415H120" />
      </g>
      <g fill="#04205c" stroke="#bdf1ff" strokeWidth="2">
        {[[1495, 330], [1500, 420], [1470, 100], [85, 440], [120, 415]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5.5" />
        ))}
      </g>

      {/* ภูเขา */}
      <path d="M-20 540L90 470L200 515L330 446L470 522L600 482L720 530L900 500L1040 536L1190 456L1320 520L1440 476L1620 534V580H-20Z" fill="url(#hs-hill)" opacity="0.85" />
      <path d="M-20 560L150 516L300 546L470 508L660 552L860 532L1080 556L1260 518L1420 550L1620 522V590H-20Z" fill="#2f8fbf" />
      <rect y="548" width="1600" height="352" fill="url(#hs-ground)" />
      {FAR_TREES.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.t < 0.4 ? "#1d6f55" : b.t < 0.8 ? "#2a8a5c" : "#46a86a"} />
      ))}

      {/* เมืองฝั่งขวา */}
      <g>
        {[[1090, 70, 34], [1180, 48, 46], [1246, 92, 30], [1360, 60, 40], [1442, 110, 34], [1565, 60, 50]].map(([x, w, h]) => (
          <g key={x}>
            <rect x={x} y={566 - h} width={w} height={h} fill="url(#hs-wall)" />
            <rect x={x - 4} y={560 - h} width={w + 8} height="8" fill="#2a7de0" />
            <path d={`M${x + 8} ${578 - h}H${x + w - 8}`} stroke="#5aa9e6" strokeWidth="7" strokeDasharray="8 6" />
          </g>
        ))}
        {RIGHT_TREES.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.t < 0.5 ? "#1f7a52" : "#35a05f"} />
        ))}
      </g>

      {/* อาคารโรงผลิตน้ำ */}
      <g>
        <rect x="300" y="482" width="300" height="86" fill="url(#hs-wall)" />
        <rect x="600" y="500" width="78" height="68" fill="#a9c8e2" />
        <path d="M286 486L318 458H584L614 486Z" fill="url(#hs-blue-v)" />
        <path d="M592 504L604 490H684L692 504Z" fill="url(#hs-blue-v)" />
        {[500, 532].map((y) => (
          <path key={y} d={`M316 ${y + 8}H586`} stroke="#2f7fd0" strokeWidth="17" strokeDasharray="20 10" />
        ))}
        <rect x="430" y="534" width="44" height="34" fill="#1a5fa8" />
        <path d="M606 534H672" stroke="#2f7fd0" strokeWidth="15" strokeDasharray="14 9" />
        <rect x="286" y="486" width="328" height="3" fill="#bfe8ff" />
      </g>

      {/* หอถังสูง */}
      <g>
        <ellipse cx="190" cy="572" rx="74" ry="9" fill="#04325a" opacity="0.4" />
        <path d="M168 568L172 372H208L212 568Z" fill="url(#hs-column)" />
        <path d="M136 566L170 372M244 566L210 372" stroke="#dcefff" strokeWidth="7" />
        <path d="M150 486H230M160 430H220" stroke="#dcefff" strokeWidth="4" />
        <path d="M124 300H256V352Q256 376 190 376T124 352Z" fill="url(#hs-column)" />
        <ellipse cx="190" cy="300" rx="66" ry="12" fill="#eef8ff" />
        <path d="M128 298Q190 244 252 298Z" fill="url(#hs-blue-v)" />
        <path d="M124 338Q190 362 256 338V352Q190 376 124 352Z" fill="#1f6fd6" />
        <path d="M190 308C190 308 178 323 178 330a12 12 0 0 0 24 0C202 323 190 308 190 308Z" fill="#1f6fd6" />
        <path d="M190 270V244" stroke="#dcefff" strokeWidth="3" />
        <circle cx="190" cy="242" r="5" fill="#ff6b5e" className="scene-blink" />
      </g>
      {LEFT_TREES.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.t < 0.4 ? "#17603f" : b.t < 0.8 ? "#228050" : "#3aa160"} />
      ))}

      {/* บ่อตกตะกอนและสะพานทางเดิน */}
      <g>
        <ellipse cx="560" cy="626" rx="150" ry="34" fill="#cfe6f6" />
        <ellipse cx="560" cy="628" rx="138" ry="27" fill="url(#hs-pool)" />

        <path d="M-10 690A270 76 0 0 0 530 690V722A270 76 0 0 1 -10 722Z" fill="url(#hs-wall)" />
        <ellipse cx="260" cy="690" rx="270" ry="76" fill="#eaf6ff" />
        <ellipse cx="260" cy="693" rx="250" ry="65" fill="url(#hs-pool)" />
        {[0.45, 0.7].map((k) => (
          <ellipse key={k} cx="260" cy="694" rx={250 * k} ry={65 * k} fill="none" stroke="#e8fdff" strokeOpacity="0.45" strokeWidth="1.6" className="scene-glint" style={{ animationDelay: `${k * 3}s` }} />
        ))}
        <ellipse cx="260" cy="692" rx="34" ry="11" fill="#eaf6ff" />
        <path d="M252 684L500 642L512 656L268 700Z" fill="#f4fbff" />
        <path d="M268 700L512 656V664L268 709Z" fill="#8fb0cc" />
        <path d="M252 668L500 628" stroke="#2f86e6" strokeWidth="3" />
        <path d="M254 676L502 636" stroke="#2f86e6" strokeWidth="14" strokeDasharray="3 22" />
      </g>
    </g>
  );
}

/** เครือข่ายและแดชบอร์ดลอย : แผนที่ จุดติดตั้ง แผงสถิติ และวงแหวนข้อมูลรอบวาล์ว */
function Hologram() {
  return (
    <g>
      {/* พื้นเข้มด้านหลังให้แผนที่และวงแหวนเด่น */}
      <ellipse cx="1300" cy="260" rx="380" ry="330" fill="url(#hs-shade)" />
      <g transform={SHRINK}>
        <circle cx={HUD.x} cy={HUD.y} r="370" fill="url(#hs-shade)" opacity="0.7" />
        <circle cx={HUD.x} cy={HUD.y} r="300" fill="url(#hs-glow)" opacity="0.75" />
      </g>

      {/* วงแหวนหมุน */}
      <g transform={`${SHRINK} translate(${HUD.x} ${HUD.y})`} fill="none" stroke="#8ae8ff">
        <g className="hero-spin">
          <circle r="244" strokeWidth="2" strokeDasharray="190 40 60 40" opacity="0.75" />
          <circle r="230" strokeWidth="9" strokeDasharray="2 14" opacity="0.5" />
        </g>
        <g className="hero-spin-back">
          <circle r="278" strokeWidth="5" strokeDasharray="120 320" strokeLinecap="round" opacity="0.8" />
          <circle r="292" strokeWidth="1.2" opacity="0.4" />
          <circle cy="-292" r="6" fill="#e6fbff" stroke="none" />
          <circle cy="292" r="4" fill="#e6fbff" stroke="none" />
        </g>
      </g>

      {/* แผนที่ */}
      <g>
        <path d={MAP} fill="none" stroke="#38d0ff" strokeWidth="14" strokeLinejoin="round" opacity="0.28" />
        <path d={MAP} transform="translate(8 14)" fill="#02205e" opacity="0.55" />
        <path d={MAP} fill="url(#hs-holo)" stroke="#d9f8ff" strokeWidth="2.6" strokeLinejoin="round" />
        <g fill="none" stroke="#bdefff" strokeWidth="1.2" opacity="0.6">
          {MAP_LINES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill="none" stroke="#e6fbff" strokeWidth="1.2" strokeDasharray="4 6" opacity="0.8">
          <path d="M1250 150L1175 196L1288 282L1360 176L1250 150L1288 282L1262 352" />
        </g>
        {PINS.map((p, i) => (
          <g key={i}>
            <ellipse cx={p.x} cy={p.y} rx="18" ry="7" fill="none" stroke="#ffe27a" strokeWidth="2" className="scene-ring" style={{ animationDelay: `${i * 0.8}s` }} />
            <path d={`M${p.x} ${p.y}C${p.x - 4} ${p.y - 12} ${p.x - 15} ${p.y - 18} ${p.x - 15} ${p.y - 29}a15 15 0 0 1 30 0C${p.x + 15} ${p.y - 18} ${p.x + 4} ${p.y - 12} ${p.x} ${p.y}Z`} fill="#ffc738" stroke="#fff6cf" strokeWidth="2" />
            <circle cx={p.x} cy={p.y - 29} r="5.5" fill="#0a3a8c" />
          </g>
        ))}
      </g>

      {/* สายข้อมูลจากพื้นที่เข้าหาวาล์ว */}
      <g fill="none" strokeLinecap="round">
        {["M1175 196C1080 190 990 270 892 264", "M1288 282C1150 300 1080 330 1040 366"].map((d, i) => (
          <g key={d}>
            <path d={d} stroke="#aef0ff" strokeWidth="1.5" opacity="0.6" />
            <path d={d} pathLength="100" stroke="#fff" strokeWidth="4" className="scene-pulse" style={{ animationDelay: `${i * 1.3}s` }} />
          </g>
        ))}
      </g>

      {/* แผงสถิติ : กราฟแท่ง สัดส่วนสถานะ และเส้นแนวโน้ม */}
      <g transform="translate(1318 404)">
        <g className="scene-bob">
          <rect width="196" height="134" rx="16" fill="#04307e" fillOpacity="0.72" stroke="#8ae8ff" strokeWidth="2" />
          <path d="M16 0H70M126 134H180" stroke="#e6fbff" strokeWidth="5" strokeLinecap="round" />
          {[30, 52, 40, 68].map((h, i) => (
            <rect key={i} x={18 + i * 20} y={82 - h} width="12" height={h} rx="3" fill="#5fe0ff" />
          ))}
          <g transform="translate(148 48)" fill="none" strokeWidth="11">
            <circle r="26" stroke="#10b981" strokeDasharray="112 164" transform="rotate(-90)" />
            <circle r="26" stroke="#a78bfa" strokeDasharray="32 164" strokeDashoffset="-114" transform="rotate(-90)" />
            <circle r="26" stroke="#ff6464" strokeDasharray="17 164" strokeDashoffset="-147" transform="rotate(-90)" />
          </g>
          <path d="M18 116L46 104L70 112L100 94L130 106L178 92" fill="none" stroke="#ffd45c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>

      {/* กระดิ่งแจ้งเตือน */}
      <g transform="translate(1058 372)" className="hero-wide">
        <g className="scene-bob" style={{ animationDelay: "1.5s" }}>
          <circle r="54" fill="url(#hs-glow)" />
          <circle r="34" fill="#04307e" fillOpacity="0.85" stroke="#ffd45c" strokeWidth="3" />
          <path d="M0 -20C-10 -20 -14 -12 -14 -3C-14 8 -19 11 -19 11H19C19 11 14 8 14 -3C14 -12 10 -20 0 -20ZM-6 15a6 6 0 0 0 12 0Z" fill="#ffd45c" />
          <circle cx="23" cy="-24" r="8" fill="#ff5252" stroke="#fff" strokeWidth="2" className="scene-blink" />
        </g>
      </g>
    </g>
  );
}

/** ประตูน้ำบนท่อประปา : ตัวเอกของภาพ */
function Valve() {
  return (
    <g>
      <ellipse cx="840" cy="782" rx="420" ry="46" fill="url(#hs-shade)" />

      {/* ท่อซ้ายโค้งลงน้ำ และท่อขวายาวออกนอกภาพ */}
      <Tube d="M712 642H612Q506 642 506 748V960" w={132} />
      <Tube d="M968 642H1820" w={132} />
      <Flange x={636} y={642} h={182} />
      <Flange x={1120} y={642} h={166} w={30} />
      <Flange x={1420} y={642} h={166} w={30} />

      {/* แสงแสดงน้ำไหลในท่อ */}
      <g fill="none" stroke="#7ff0ff" strokeLinecap="round">
        <path d="M975 668H1810" strokeWidth="5" strokeDasharray="46 74" className="hero-flow" />
        <path d="M506 940V748Q506 668 600 668H630" strokeWidth="5" strokeDasharray="46 74" className="hero-flow" />
      </g>

      {/* ตัวเรือน */}
      <path d="M742 562C780 556 786 532 778 514H902C894 532 900 556 938 562V722C912 726 904 772 840 776C776 772 768 726 742 722Z" fill="url(#hs-body)" />
      <path d="M790 548C770 610 772 690 806 740" fill="none" stroke="#bfe6ff" strokeWidth="9" strokeLinecap="round" opacity="0.45" />
      <path d="M884 540C912 600 914 690 880 744" fill="none" stroke="#021c52" strokeWidth="12" strokeLinecap="round" opacity="0.35" />
      <rect x="800" y="752" width="80" height="30" rx="10" fill="url(#hs-blue-h)" />

      {/* ตราหยดน้ำกลางตัวเรือน */}
      <circle cx="840" cy="642" r="54" fill="url(#hs-blue-h)" stroke="#9fdcff" strokeWidth="3" />
      <circle cx="840" cy="642" r="38" fill="#eaf8ff" />
      <path d="M840 610C840 610 817 639 817 652a23 23 0 0 0 46 0C863 639 840 610 840 610Z" fill="url(#hs-blue-v)" />
      <path d="M828 653q1 11 11 14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />

      <Flange x={710} y={642} h={214} />
      <Flange x={934} y={642} h={214} />

      {/* ฝาครอบ */}
      <rect x="748" y="494" width="184" height="30" rx="9" fill="url(#hs-blue-h)" />
      <rect x="752" y="496" width="176" height="6" rx="3" fill="#9fdcff" opacity="0.6" />
      <path d="M776 494L796 414Q800 396 820 394H860Q880 396 884 414L904 494Z" fill="url(#hs-blue-h)" />
      <path d="M818 402L806 488" stroke="#d6f1ff" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      {[766, 804, 876, 914].map((x) => (
        <Bolt key={x} x={x} y={490} />
      ))}
      <rect x="806" y="374" width="68" height="24" rx="6" fill="url(#hs-blue-h)" />
      <rect x="816" y="358" width="48" height="18" rx="4" fill="url(#hs-bolt)" />

      {/* ก้านวาล์ว */}
      <rect x="826" y="276" width="28" height="84" fill="url(#hs-stem)" />
      {[298, 308, 318, 328, 338, 348].map((y) => (
        <path key={y} d={`M826 ${y}l28 -5`} stroke="#41597a" strokeWidth="2" opacity="0.7" />
      ))}

      {/* พวงมาลัย : ก้านหมุนช้าๆ ในมุมมองเอียง */}
      <g>
        <ellipse cx="840" cy="294" rx="184" ry="54" fill="none" stroke="#03205e" strokeWidth="30" />
        <g transform="translate(840 282) scale(1 0.29)">
          <g className="hero-spin">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <rect x="16" y="-11" width="164" height="22" rx="8" fill="#1566dc" />
                <rect x="24" y="-8" width="148" height="7" rx="3.5" fill="#7cc8ff" />
              </g>
            ))}
          </g>
        </g>
        <ellipse cx="840" cy="282" rx="184" ry="54" fill="none" stroke="url(#hs-wheel)" strokeWidth="30" />
        <ellipse cx="840" cy="275" rx="184" ry="52" fill="none" stroke="#d6f1ff" strokeWidth="4" opacity="0.7" />
        <path d="M805 262V282A35 12 0 0 0 875 282V262Z" fill="url(#hs-blue-h)" />
        <ellipse cx="840" cy="262" rx="35" ry="12" fill="#3a9bff" />
        <rect x="827" y="244" width="26" height="18" rx="4" fill="url(#hs-bolt)" />
        <ellipse cx="840" cy="244" rx="13" ry="5" fill="#f4fbff" />
      </g>

      {/* สัญญาณไร้สายเหนือวาล์ว */}
      <g fill="none" stroke="#eafcff" strokeLinecap="round">
        <circle cx="840" cy="196" r="70" fill="url(#hs-glow)" stroke="none" />
        {[30, 56, 82].map((r, i) => (
          <path key={r} d={`M${n1(840 - r * 0.77)} ${n1(202 - r * 0.64)}A${r} ${r} 0 0 1 ${n1(840 + r * 0.77)} ${n1(202 - r * 0.64)}`} strokeWidth={13 - i} className="hero-signal" style={{ animationDelay: `${i * 0.35}s` }} />
        ))}
        <circle cx="840" cy="202" r="10" fill="#eafcff" stroke="none" />
      </g>
    </g>
  );
}

/** สายน้ำด้านล่าง ฟองกระเซ็น และใบไม้มุมภาพ */
function Water() {
  return (
    <g>
      <path d="M0 790C140 752 260 826 420 800S620 752 760 790S1010 838 1180 796S1430 746 1600 786V900H0Z" fill="url(#hs-water)" />
      <path d="M0 790C140 752 260 826 420 800S620 752 760 790S1010 838 1180 796S1430 746 1600 786" fill="none" stroke="#effdff" strokeWidth="4" opacity="0.85" />
      <path d="M0 838C180 800 330 872 520 842S860 800 1040 848S1420 880 1600 826" fill="none" stroke="#9be8ff" strokeWidth="3" opacity="0.55" />
      <path d="M0 872C220 846 420 900 660 874S1120 846 1340 882S1520 880 1600 864" fill="none" stroke="#9be8ff" strokeWidth="2" opacity="0.4" />

      {/* น้ำกระเซ็นรอบปลายท่อ */}
      <g fill="#f2feff">
        <g transform="translate(52 0)">
        <path d="M404 812C430 790 440 748 462 770C466 730 488 722 492 762C506 716 534 728 524 766C552 730 572 756 556 786C590 764 608 790 584 806C556 830 440 834 404 812Z" opacity="0.88" />
        <path d="M430 814C462 800 470 772 488 792C502 764 520 772 522 798C544 778 560 796 548 812C520 828 462 828 430 814Z" fill="#8fe0ff" />
        </g>
        <path d="M900 794C922 778 928 752 946 772C956 744 976 752 972 776C996 756 1012 778 998 794C980 808 926 810 900 794Z" opacity="0.7" />
        {DROPS.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} className={i % 3 === 0 ? "scene-blink" : undefined} style={i % 3 === 0 ? { animationDelay: `${d.d}s` } : undefined} />
        ))}
      </g>

      <Leaf x={-14} y={912} a={-58} s={1.35} />
      <Leaf x={10} y={916} a={-22} s={1.15} />
      <Leaf x={-24} y={868} a={-30} s={0.8} c="#2f9440" />
      <Leaf x={1612} y={914} a={-124} s={1.35} />
      <Leaf x={1590} y={918} a={-158} s={1.1} />
      <Leaf x={1624} y={866} a={-150} s={0.8} c="#2f9440" />
    </g>
  );
}

export default function HeroScene() {
  return (
    <div className="scene-root absolute inset-0 overflow-hidden bg-[#06348c]" aria-hidden>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="hero-svg">
        <Defs />
        <Backdrop />
        <Hologram />
          <g transform={SHRINK}>
          <Valve />
        </g>
        <Water />
      </svg>
    </div>
  );
}
