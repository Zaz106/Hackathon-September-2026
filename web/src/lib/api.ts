/** Typed fetch helpers for the campus-outage-planner API. */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5080";

export type Campus = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  block: number;
  studySeats: number;
};

export type Outage = { start: string; end: string };
export type CampusSchedule = { campusId: string; outages: Outage[] };

export type CampusStatus = {
  campusId: string;
  powered: boolean;
  nextChange: string | null;
};

export type RelocationOption = {
  campusId: string;
  travelMinutes: number;
  poweredFrom?: string;
  poweredUntil: string;
};

export type Plan = {
  from: string;
  stayPut: boolean;
  fullyPowered: RelocationOption[];
  partiallyPowered: RelocationOption[];
};

export type DayInfo = {
  date: string;   // "yyyy-MM-dd"
  stage: number;  // 1–6
};

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    throw new Error(`API ${res.status} for ${path}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}

export const getCampuses = () => getJson<Campus[]>("/campuses");
export const getDays     = (count = 30) => getJson<DayInfo[]>(`/days?count=${count}`);
export const getSchedule = (stage: number) => getJson<CampusSchedule[]>(`/schedule?stage=${stage}`);
export const getPlan     = (from: string, start: string, end: string, stage: number) =>
  getJson<Plan>(
    `/plan?from=${encodeURIComponent(from)}&start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}&stage=${stage}`,
  );
