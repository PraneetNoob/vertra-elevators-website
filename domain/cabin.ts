import { z } from "zod";
import { ceilingOptions, ceilingName } from "./ceiling-designs";
export const panelStyles = [
  {
    id: "panoramic",
    name: "Glazed rear cabin",
    description: "Framed rear glazing with solid side walls",
  },
  {
    id: "fluted",
    name: "Vertical flutes",
    description: "Deep vertical ribs and metal reveals",
  },
  {
    id: "vertical",
    name: "Architectural panels",
    description: "Full-height panels with slim metal joints",
  },
  {
    id: "two-tone",
    name: "Framed feature wall",
    description: "Metal borders and contrasting rear wall",
  },
  {
    id: "shaker",
    name: "Shaker & colonial",
    description: "Framed, routed panels",
  },
  {
    id: "luxury",
    name: "Luxury paneling",
    description: "Clean horizontal panels",
  },
  {
    id: "veneer",
    name: "Unfinished veneer",
    description: "Natural wood grain",
  },
  {
    id: "melamine",
    name: "Standard melamine",
    description: "Full-height wall panels",
  },
  {
    id: "raised",
    name: "Raised hardwood",
    description: "Traditional raised panels",
  },
] as const;
export const wallFinishes = [
  {
    id: "hairline",
    name: "Hairline Stainless",
    color: "#aeb9bd",
    grain: false,
  },
  { id: "champagne", name: "Champagne Steel", color: "#c3b197", grain: false },
  { id: "rose-gold", name: "Rose Gold Steel", color: "#bc9385", grain: false },
  { id: "gold-steel", name: "Gold Steel", color: "#c8a14f", grain: false },
  { id: "black-steel", name: "Black Steel", color: "#3b3f42", grain: false },
  { id: "white-marble", name: "Ivory Marble", color: "#ece8df", grain: false },
  { id: "black-marble", name: "Noir Marble", color: "#292d30", grain: false },
  { id: "onyx", name: "Honey Onyx", color: "#c2a678", grain: false },
  { id: "sage", name: "Sage Matte", color: "#929c88", grain: false },
  { id: "navy", name: "Midnight Blue", color: "#243e53", grain: false },
  { id: "travertine", name: "Sand Travertine", color: "#c9bdab", grain: false },
  { id: "walnut", name: "Walnut", color: "#785035", grain: true },
  { id: "pearl", name: "Pearl Matrix", color: "#ddd8cb", grain: false },
  { id: "elm", name: "Metallic Elm", color: "#544c48", grain: true },
  { id: "kenya", name: "Kenya", color: "#a58b60", grain: true },
  { id: "maple", name: "Natural Maple", color: "#d8bc86", grain: true },
  { id: "linen", name: "Linen", color: "#e5dfd0", grain: false },
  { id: "white", name: "Architectural White", color: "#f2f0e9", grain: false },
  { id: "black", name: "Graphite Black", color: "#242b2c", grain: false },
  { id: "grey", name: "Silver Grey", color: "#929da1", grain: false },
  { id: "oak", name: "Natural Oak", color: "#bd9362", grain: true },
] as const;
export const metals = [
  { id: "champagne", name: "Champagne", color: "#c3b197" },
  { id: "rose-gold", name: "Rose Gold", color: "#bc9385" },
  { id: "stainless", name: "Brushed Stainless", color: "#b9c3cb" },
  { id: "brass", name: "Brushed Brass", color: "#c5a267" },
  { id: "bronze", name: "Bronze", color: "#8c7051" },
  { id: "black", name: "Blackened Steel", color: "#30373c" },
  { id: "white", name: "White", color: "#eeeae2" },
  { id: "silver", name: "Clear Anodized", color: "#d2d7d9" },
] as const;
export const floors = [
  { id: "terrazzo", name: "Light Terrazzo", color: "#d0ccc2" },
  { id: "sand-stone", name: "Sand Stone", color: "#c9bdab" },
  { id: "concrete", name: "Soft Concrete", color: "#a2a6a5" },
  { id: "light-wood", name: "Light Wood", color: "#b99b70" },
  { id: "dark-wood", name: "Dark Wood", color: "#624731" },
  { id: "grey-stone", name: "Grey Stone", color: "#788080" },
  { id: "white-marble", name: "White Marble", color: "#e9e7df" },
  { id: "black-granite", name: "Black Granite", color: "#262e30" },
] as const;
export const copStyles = [
  {
    id: "full-height",
    name: "Full-height control panel",
    description: "Continuous metal column with tactile controls",
  },
  {
    id: "black-glass",
    name: "Black glass control panel",
    description: "Dark glass, illuminated touch-style buttons",
  },
  {
    id: "white-glass",
    name: "White glass control panel",
    description: "Light glass, warm illuminated controls",
  },
  {
    id: "horizontal",
    name: "Horizontal control panel",
    description: "Low horizontal tactile panel",
  },
  {
    id: "standard",
    name: "Standard control panel",
    description: "Tactile floor buttons",
  },
  {
    id: "touchscreen",
    name: "Touchscreen control panel",
    description: "Full-colour display",
  },
  { id: "slim", name: "Slim control panel", description: "Compact vertical panel" },
] as const;
export const gateStyles = [
  {
    id: "auto-slim",
    name: "Auto Slim",
    description: "Automatic sliding panels",
  },
] as const;
export const landingStyles = [
  {
    id: "vision",
    name: "Vision-panel door",
    description: "Framed sliding door with glazed viewing windows",
  },
  {
    id: "full-glass",
    name: "Full glass sliding",
    description: "Full-height framed glazing",
  },
  {
    id: "designer",
    name: "Designer sliding",
    description: "Sliding metal leaves with decorative inlays",
  },
  {
    id: "sliding",
    name: "Sliding Door",
    description: "Automatic centre opening",
  },
] as const;
export const hallStyles = [
  {
    id: "black-glass",
    name: "Black glass LOP",
    description: "Glass face, indicator and illuminated arrows",
  },
  {
    id: "white-glass",
    name: "White glass LOP",
    description: "Light glass with warm display",
  },
  {
    id: "halo",
    name: "Halo LOP",
    description: "Circular station with illuminated ring",
  },
  {
    id: "slim",
    name: "Slim LOP",
    description: "Narrow flush-style call station",
  },
  { id: "round", name: "Round", description: "Round call station" },
  {
    id: "rectangular",
    name: "Rectangular",
    description: "Tactile push button",
  },
  {
    id: "digital",
    name: "Digital",
    description: "Floor indicator & call buttons",
  },
] as const;
const ids = <T extends { id: string }>(items: readonly T[]) =>
  items.map((v) => v.id) as [T["id"], ...T["id"][]];
const metal = z.enum(ids(metals));
export const rearFeatures = [
  { id: "none", name: "Plain rear wall" },
  { id: "full-mirror", name: "Full-height mirror" },
  { id: "half-mirror", name: "Half-height mirror" },
  { id: "arch-mirror", name: "Backlit arch mirror" },
  { id: "centre-mirror", name: "Central mirror strip" },
] as const;
export const doorPatterns = [
  { id: "plain", name: "Plain metal" },
  { id: "vertical-lines", name: "Linear inlay" },
  { id: "geometric", name: "Deco geometry" },
  { id: "wave", name: "Flowing wave" },
] as const;
export const cabinSchema = z
  .object({
    version: z.literal(1),
    panelStyle: z.enum(ids(panelStyles)),
    wallFinish: z.enum(ids(wallFinishes)),
    rearWallFinish: z.enum(ids(wallFinishes)).nullable().default(null),
    rearFeature: z.enum(ids(rearFeatures)).default("none"),
    handrailProfile: z.enum(["round", "flat"]).default("round"),
    lightingTemperature: z.enum(["warm", "neutral", "cool"]).default("warm"),
    doorPattern: z.enum(ids(doorPatterns)).default("plain"),
    buttonStyle: z.enum(["round", "square"]).default("round"),
    backer: z.enum(["black", "white"]),
    floorFinish: z.enum(ids(floors)),
    copStyle: z.enum(ids(copStyles)),
    copSide: z.enum(["left", "right"]),
    copFinish: metal,
    fixtureMode: z.enum(["matched", "custom"]),
    handrail: z.enum(["back", "three-sided", "left", "right", "none"]),
    handrailFinish: metal,
    lightFinish: metal,
    ceiling: z.enum(ids(ceilingOptions)),
    ceilingFit: z.enum(["fill", "proportional"]).default("fill"),
    gateStyle: z.preprocess(value => ["accordion", "bifold"].includes(String(value)) ? "auto-slim" : value, z.enum(["auto-slim", "accordion", "bifold"])),
    gateFinish: metal,
    gatePanel: z.enum(["solid", "glass"]),
    landingStyle: z.preprocess(value => ["none", "flush", "two-panel", "five-panel", "frame"].includes(String(value)) ? "sliding" : value, z.enum(["vision", "full-glass", "designer", "none", "flush", "two-panel", "five-panel", "frame", "sliding"])),
    landingFinish: z.enum([
      "white",
      "black",
      "walnut",
      "oak",
      "stainless",
      "brass",
      "bronze",
      "champagne",
      "rose-gold",
    ]),
    hallStyle: z.enum(ids(hallStyles)),
    hallFinish: metal,
    width: z.number().int().min(600).max(3000),
    depth: z.number().int().min(600).max(3000),
    height: z.number().int().min(1800).max(3000),
    stops: z.number().int().min(2).max(20),
  })
  .strict();
export type CabinConfig = z.infer<typeof cabinSchema>;
export const defaultCabin: CabinConfig = {
  version: 1,
  panelStyle: "luxury",
  wallFinish: "walnut",
  rearWallFinish: null,
  rearFeature: "none",
  handrailProfile: "round",
  lightingTemperature: "warm",
  doorPattern: "plain",
  buttonStyle: "round",
  backer: "black",
  floorFinish: "light-wood",
  copStyle: "standard",
  copSide: "right",
  copFinish: "stainless",
  fixtureMode: "matched",
  handrail: "back",
  handrailFinish: "stainless",
  lightFinish: "stainless",
  ceiling: "four-spots",
  ceilingFit: "fill",
  gateStyle: "auto-slim",
  gateFinish: "stainless",
  gatePanel: "glass",
  landingStyle: "sliding",
  landingFinish: "white",
  hallStyle: "rectangular",
  hallFinish: "stainless",
  width: 1200,
  depth: 1000,
  height: 2200,
  stops: 2,
};
export function parseCabin(value: unknown): CabinConfig {
  return cabinSchema.parse(
    typeof value === "string" ? JSON.parse(value) : value,
  );
}
export function choiceName(
  items: readonly { id: string; name: string }[],
  id: string,
) {
  return items.find((x) => x.id === id)?.name ?? id;
}
export function cabinSummary(c: CabinConfig) {
  c = automaticDoors(c);
  return [
    [
      "Cab walls",
      choiceName(panelStyles, c.panelStyle) +
        " · " +
        choiceName(wallFinishes, c.wallFinish),
    ],
    ["Panel backing", c.backer === "black" ? "Black" : "White"],
    [
      "Rear wall",
      choiceName(wallFinishes, c.rearWallFinish ?? c.wallFinish) +
        " · " +
        choiceName(rearFeatures, c.rearFeature),
    ],
    ["Floor", choiceName(floors, c.floorFinish)],
    [
      "Cabin controls",
      choiceName(copStyles, c.copStyle) +
        " · " +
        choiceName(metals, c.copFinish),
    ],
    [
      "Handrail",
      ({none:'No handrail',back:'Rear handrail',left:'Left handrail',right:'Right handrail',both:'Handrails on both sides','three-sided':'Handrails on three walls'} as Record<string,string>)[c.handrail] +
        " · " +
        ({round:'Round profile',flat:'Flat profile'} as Record<string,string>)[c.handrailProfile] +
        " · " +
        choiceName(
          metals,
          c.fixtureMode === "matched" ? c.copFinish : c.handrailFinish,
        ),
    ],
    [
      "Lighting tone",
      c.lightingTemperature === "warm"
        ? "Warm · 3000 K visualisation"
        : c.lightingTemperature === "neutral"
          ? "Neutral · 4000 K visualisation"
          : "Cool · 5000 K visualisation",
    ],
    ["Door decoration", choiceName(doorPatterns, c.doorPattern)],
    ["Control buttons", c.buttonStyle === "round" ? "Round buttons" : "Square buttons"],
    [
      "Ceiling",
      ceilingName(c.ceiling) +
        " · " +
        choiceName(
          metals,
          c.fixtureMode === "matched" ? c.copFinish : c.lightFinish,
        ),
    ],
    [
      "Gate",
      choiceName(gateStyles, c.gateStyle) +
        " · " +
        choiceName(metals, c.gateFinish) +
        " · " +
        (c.gatePanel === "glass" ? "Glass panel" : "Solid panel"),
    ],
    [
      "Landing door",
      choiceName(landingStyles, c.landingStyle) + " · " + c.landingFinish.replace(/-/g," ").replace(/^./,x=>x.toUpperCase()),
    ],
    [
      "Hall calls",
      choiceName(hallStyles, c.hallStyle) +
        " · " +
        choiceName(metals, c.hallFinish),
    ],
    ["Cab size", `${c.width} × ${c.depth} × ${c.height} mm`],
    ["Control panel side", c.copSide === "left" ? "Left side" : "Right side"],
    ["Ceiling pattern layout", c.ceilingFit === "fill" ? "Fills the ceiling" : "Original proportions"],
    ["Metal coordination", c.fixtureMode === "matched" ? "Matched to controls" : "Independent finishes"],
    ["Stops", String(c.stops)],
  ];
}
export function cabinFromDesign(
  row: Record<string, any> | null,
  model?: Record<string, any>,
): CabinConfig {
  if (row?.cabin_configuration) {
    try {
      return parseCabin(row.cabin_configuration);
    } catch {
      throw new Error(
        "This saved cabin configuration cannot be read. Export the record and check its configuration version before editing.",
      );
    }
  }
  const clamp = (v: unknown, fallback: number, min: number, max: number) =>
    typeof v === "number" && Number.isFinite(v)
      ? Math.max(min, Math.min(max, Math.round(v)))
      : fallback;
  const walls = String(row?.walls ?? "").toLowerCase(),
    floor = String(row?.floor ?? "").toLowerCase();
  return {
    ...defaultCabin,
    width: clamp(model?.cabin_width, 1200, 600, 3000),
    depth: clamp(model?.cabin_depth, 1000, 600, 3000),
    stops: clamp(row?.stops, 2, 2, 20),
    wallFinish: /oak/.test(walls)
      ? "oak"
      : /wood|walnut/.test(walls)
        ? "walnut"
        : /white/.test(walls)
          ? "white"
          : /black/.test(walls)
            ? "black"
            : row
              ? "grey"
              : defaultCabin.wallFinish,
    floorFinish: /white|marble/.test(floor)
      ? "white-marble"
      : /dark|granite/.test(floor)
        ? "black-granite"
        : /wood/.test(floor)
          ? "light-wood"
          : row
            ? "grey-stone"
            : defaultCabin.floorFinish,
  };
}
export function cabinDesignFields(c: CabinConfig) {
  c = automaticDoors(c);
  return {
    walls:
      choiceName(panelStyles, c.panelStyle) +
      " / " +
      choiceName(wallFinishes, c.wallFinish),
    floor: choiceName(floors, c.floorFinish),
    ceiling:
      ceilingName(c.ceiling) +
      " / " +
      choiceName(
        metals,
        c.fixtureMode === "matched" ? c.copFinish : c.lightFinish,
      ),
    door:
      choiceName(gateStyles, c.gateStyle) +
      " / " +
      choiceName(metals, c.gateFinish),
    stops: c.stops,
    cabin_configuration: JSON.stringify(c),
  };
}

/** Automatic sliding entrances only; upgrades legacy saved configurations. */
export function automaticDoors(c: CabinConfig): CabinConfig {
 return {...c, gateStyle:"auto-slim", landingStyle:["vision","full-glass","designer","sliding"].includes(c.landingStyle)?c.landingStyle:"sliding"};
}
