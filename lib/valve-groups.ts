import { ValveWithBranch } from "@/types";

// จัดกลุ่มวาล์วสำหรับกราฟองค์ประกอบ และใช้กติกาเดียวกันตอนเจาะดูในตาราง
export type Dimension = "brand" | "type" | "size" | "age";

export const DIMENSIONS: { id: Dimension; label: string }[] = [
  { id: "brand", label: "ยี่ห้อ" },
  { id: "type", label: "ชนิด" },
  { id: "size", label: "ขนาด" },
  { id: "age", label: "อายุติดตั้ง" },
];

const UNKNOWN = "unknown";

const AGE_BANDS = [
  { key: "0-5", max: 5, label: "ไม่เกิน 5 ปี" },
  { key: "6-10", max: 10, label: "6–10 ปี" },
  { key: "11-15", max: 15, label: "11–15 ปี" },
  { key: "16-20", max: 20, label: "16–20 ปี" },
  { key: "21+", max: Infinity, label: "เกิน 20 ปี" },
];

export function groupKey(valve: ValveWithBranch, dimension: Dimension): string {
  if (dimension === "brand") return valve.brand?.trim().toLowerCase() || UNKNOWN;
  if (dimension === "type") return valve.valve_type?.trim().toLowerCase() || UNKNOWN;
  if (dimension === "size") return valve.size_mm ? String(valve.size_mm) : UNKNOWN;
  if (!valve.install_year_be) return UNKNOWN;
  const age = new Date().getFullYear() + 543 - valve.install_year_be;
  return AGE_BANDS.find((band) => age <= band.max)!.key;
}

export function groupLabel(dimension: Dimension, key: string, sample?: ValveWithBranch): string {
  if (key === UNKNOWN) return "ไม่ระบุ";
  if (dimension === "size") return `${key} มม.`;
  if (dimension === "age") return AGE_BANDS.find((band) => band.key === key)?.label ?? key;
  const raw = dimension === "brand" ? sample?.brand : sample?.valve_type;
  return raw?.trim() || key;
}

export type ValveGroup = { key: string; label: string; valves: ValveWithBranch[] };

/** ยี่ห้อ/ชนิดเรียงจากมากไปน้อย, ขนาดและอายุเรียงตามค่า */
export function buildGroups(valves: ValveWithBranch[], dimension: Dimension): ValveGroup[] {
  const map = new Map<string, ValveWithBranch[]>();
  for (const v of valves) {
    const key = groupKey(v, dimension);
    const list = map.get(key);
    if (list) list.push(v);
    else map.set(key, [v]);
  }

  const groups = [...map].map(([key, list]) => ({ key, label: groupLabel(dimension, key, list[0]), valves: list }));

  if (dimension === "size") return groups.sort((a, b) => (Number(a.key) || Infinity) - (Number(b.key) || Infinity));
  if (dimension === "age") {
    const order = [...AGE_BANDS.map((band) => band.key), UNKNOWN];
    return groups.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }
  return groups.sort((a, b) => b.valves.length - a.valves.length);
}
