export type CabinPart =
  | "walls"
  | "cop"
  | "fixtures"
  | "ceiling"
  | "gate"
  | "landing"
  | "hall";
export function cabinPartForNames(names: string[]): CabinPart | null {
  const text = names.join(" ").toLowerCase();
  if (/hall call|hall halo|hall.*station/.test(text)) return "hall";
  if (/operating panel|\bcop\b/.test(text)) return "cop";
  if (/landing/.test(text)) return "landing";
  if (/gate|entrance/.test(text)) return "gate";
  if (/ceiling|spotlight|downlight/.test(text)) return "ceiling";
  if (/handrail|skirting/.test(text)) return "fixtures";
  if (/wall|mirror|floor/.test(text)) return "walls";
  return null;
}
