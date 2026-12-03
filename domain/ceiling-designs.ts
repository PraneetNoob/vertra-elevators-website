export const standardCeilings = [
  { id: "linear", name: "Twin light lines" },
  { id: "halo", name: "Floating halo" },
  { id: "luminous", name: "Luminous lightbox" },
  { id: "slatted", name: "Architectural slats" },
  { id: "four-spots", name: "Four spotlights" },
  { id: "perimeter", name: "Perimeter lighting" },
  { id: "grid", name: "Light grid" },
] as const;
// Stable IDs follow the supplied sheets, left to right and top to bottom.
export const ceilingDesigns = [
  { id: "ve-c01", code: "VE-C01", name: "Spiral perforations" },
  { id: "ve-c02", code: "VE-C02", name: "Diamond starburst" },
  { id: "ve-c03", code: "VE-C03", name: "Interlocking rings" },
  { id: "ve-c04", code: "VE-C04", name: "Ornamental compass" },
  { id: "ve-c05", code: "VE-C05", name: "Geometric rosette" },
  { id: "ve-c06", code: "VE-C06", name: "Scroll sunburst" },
  { id: "ve-c07", code: "VE-C07", name: "Woven petals" },
  { id: "ve-c08", code: "VE-C08", name: "Floral quadrants" },
  { id: "ve-c09", code: "VE-C09", name: "Flame rosette" },
  { id: "ve-c10", code: "VE-C10", name: "Woven rosette & corners" },
  { id: "ve-c11", code: "VE-C11", name: "Compass & corners" },
  { id: "ve-c12", code: "VE-C12", name: "Square lattice" },
  { id: "ve-c13", code: "VE-C13", name: "Daisy garden" },
  { id: "ve-c14", code: "VE-C14", name: "Fan rays" },
  { id: "ve-c15", code: "VE-C15", name: "Radiating perforations" },
  { id: "ve-c16", code: "VE-C16", name: "Concentric mandala" },
  { id: "ve-c17", code: "VE-C17", name: "Fourfold ornament" },
  { id: "ve-c18", code: "VE-C18", name: "Star lattice" },
  { id: "ve-c19", code: "VE-C19", name: "Petal mandala" },
] as const;
export const ceilingOptions = [...standardCeilings, ...ceilingDesigns];
export function ceilingName(id: string) {
  const pattern = ceilingDesigns.find((p) => p.id === id);
  return pattern
    ? `${pattern.code} · ${pattern.name}`
    : (standardCeilings.find((p) => p.id === id)?.name ?? id);
}
