export type ThemeName = "ancient" | "nature" | "biology" | "space" | "technology" | "history" | "earth" | "abstract";

export type WorldItem = {
  category: string;
  type: string;
  count: number;
  scale?: number;
};

export type WorldBlueprint = {
  version: 1;
  theme: ThemeName;
  terrain: { shape: "flat" | "hills" | "valley" | "crater"; roughness: number; color: string };
  biome: { ground: string; accent: string; water: boolean };
  atmosphere: { sky: string; fog: string; fogDensity: number; lightColor: string; lightIntensity: number };
  roads: { count: number; width: number };
  assets: WorldItem[];
  hotspots: Array<{ title: string; category: string; type: string }>;
};

const themes: ThemeName[] = ["ancient", "nature", "biology", "space", "technology", "history", "earth", "abstract"];
const shapes = ["flat", "hills", "valley", "crater"] as const;
const safeColor = (value: unknown, fallback: string) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
const num = (value: unknown, fallback: number, min: number, max: number) => Math.max(min, Math.min(max, Number(value) || fallback));

export function validateBlueprint(value: unknown): WorldBlueprint {
  const x = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const terrain = x.terrain && typeof x.terrain === "object" ? x.terrain as Record<string, unknown> : {};
  const biome = x.biome && typeof x.biome === "object" ? x.biome as Record<string, unknown> : {};
  const atmosphere = x.atmosphere && typeof x.atmosphere === "object" ? x.atmosphere as Record<string, unknown> : {};
  const roads = x.roads && typeof x.roads === "object" ? x.roads as Record<string, unknown> : {};
  const theme = themes.includes(x.theme as ThemeName) ? x.theme as ThemeName : "abstract";
  const shape = shapes.includes(terrain.shape as typeof shapes[number]) ? terrain.shape as typeof shapes[number] : "hills";
  const rawAssets = Array.isArray(x.assets) ? x.assets : [];
  const assets = rawAssets.slice(0, 12).map((item) => {
    const a = item && typeof item === "object" ? item as Record<string, unknown> : {};
    const requestedCategory = String(a.category || theme).toLowerCase() as ThemeName;
    return { category: themes.includes(requestedCategory) ? requestedCategory : theme, type: String(a.type || "marker").slice(0, 30), count: Math.round(num(a.count, 4, 1, 24)), scale: num(a.scale, 1, .3, 4) };
  });
  const rawHotspots = Array.isArray(x.hotspots) ? x.hotspots : [];
  const hotspots = rawHotspots.slice(0, 6).map((item, i) => {
    const h = item && typeof item === "object" ? item as Record<string, unknown> : {};
    return { title: String(h.title || `Learning station ${i + 1}`).slice(0, 60), category: String(h.category || theme).slice(0, 30), type: String(h.type || "hotspot").slice(0, 30) };
  });
  return {
    version: 1, theme,
    terrain: { shape, roughness: num(terrain.roughness, .35, 0, 1), color: safeColor(terrain.color, "#183453") },
    biome: { ground: safeColor(biome.ground, "#183453"), accent: safeColor(biome.accent, "#68dfff"), water: Boolean(biome.water) },
    atmosphere: { sky: safeColor(atmosphere.sky, "#020817"), fog: safeColor(atmosphere.fog, "#10284a"), fogDensity: num(atmosphere.fogDensity, .012, 0, .04), lightColor: safeColor(atmosphere.lightColor, "#d8efff"), lightIntensity: num(atmosphere.lightIntensity, 2, .3, 6) },
    roads: { count: Math.round(num(roads.count, 1, 0, 4)), width: num(roads.width, 2, .6, 6) },
    assets: assets.length ? assets : [{ category: theme, type: "marker", count: 12, scale: 1 }],
    hotspots: hotspots.length ? hotspots : Array.from({ length: 6 }, (_, i) => ({ title: `Learning station ${i + 1}`, category: theme, type: "hotspot" }))
  };
}

export function readBlueprint(topic: string): WorldBlueprint | null {
  try { const raw = localStorage.getItem(`loka-world:${topic.toLowerCase()}`); return raw ? validateBlueprint(JSON.parse(raw)) : null; } catch { return null; }
}
