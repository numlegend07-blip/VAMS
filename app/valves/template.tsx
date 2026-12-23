// template สร้างใหม่ทุกครั้งที่เปลี่ยนหน้า จึงเล่นแอนิเมชันเข้าหน้าได้ทุกครั้ง
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
