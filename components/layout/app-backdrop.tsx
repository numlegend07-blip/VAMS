/** ฉากหลังของทุกหน้าในระบบ : ไล่สีฟ้าน้ำจากด้านบน และคลื่นจางๆ ที่ขอบล่าง ตั้งใจให้เรียบ ไม่แย่งสายตาจากข้อมูล */
export default function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background print:hidden">
      <div className="absolute inset-x-0 top-0 h-96 bg-linear-to-b from-[#cfe8fd] to-transparent dark:from-[#0c2b55]" />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="absolute -left-32 top-1/2 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-56 w-full text-primary">
        <path d="M0 150C180 90 360 90 540 140S900 200 1080 150 1320 80 1440 110V260H0Z" fill="currentColor" opacity="0.07" />
        <path d="M0 190C220 140 420 150 620 190S1000 240 1200 195 1380 150 1440 160V260H0Z" fill="currentColor" opacity="0.09" />
        <path d="M0 225C240 200 480 210 720 228S1200 250 1440 215V260H0Z" fill="currentColor" opacity="0.1" />
      </svg>
    </div>
  );
}
