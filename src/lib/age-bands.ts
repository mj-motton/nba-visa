export const AGE_BANDS = [
  { key: "under-18", label: "Under 18", min: 0, max: 17 },
  { key: "18-24", label: "18-24", min: 18, max: 24 },
  { key: "25-34", label: "25-34", min: 25, max: 34 },
  { key: "35-49", label: "35-49", min: 35, max: 49 },
  { key: "50-plus", label: "50+", min: 50, max: 200 }
] as const;

export type AgeBandKey = (typeof AGE_BANDS)[number]["key"];

export function getAgeBand(age: number): AgeBandKey {
  const band = AGE_BANDS.find((candidate) => age >= candidate.min && age <= candidate.max);

  if (!band) {
    return "under-18";
  }

  return band.key;
}
