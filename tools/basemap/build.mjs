#!/usr/bin/env node
/**
 * Builds the theatre basemap (src/data/geo/theatre.json) from Natural Earth.
 *
 * Not part of the app build: run by hand when the basemap needs to change.
 *
 *   mkdir -p /tmp/ne && cd /tmp/ne
 *   for f in ne_50m_admin_0_countries ne_50m_rivers_lake_centerlines ne_50m_lakes \
 *            ne_50m_urban_areas ne_10m_bathymetry_K_200 ne_10m_bathymetry_J_1000; do
 *     curl -sSO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/$f.geojson
 *   done
 *   npm i --prefix /tmp/ne-tools mapshaper@0.6 @turf/turf@7
 *   NODE_PATH=/tmp/ne-tools/node_modules PATH=/tmp/ne-tools/node_modules/.bin:$PATH \
 *     node tools/basemap/build.mjs /tmp/ne
 *
 * Countries are regrouped into the 1989 blocs: the USSR, Czechoslovakia and
 * Yugoslavia are dissolved, Germany is split into FRG and GDR along the inner
 * border from src/data/front.ts, and West Berlin is cut out as a rough enclave.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const require = createRequire(join(process.env.NODE_PATH ?? ".", "x.js"));
const turf = require("@turf/turf");

const src = resolve(process.argv[2] ?? "/tmp/ne");
const out = resolve("src/data/geo/theatre.json");
const work = mkdtempSync(join(tmpdir(), "basemap-"));
const BBOX = [-34, 33, 52, 72.5];

const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const shaper = (args) => execFileSync("mapshaper", args, { stdio: ["ignore", "ignore", "inherit"] });

/** id -> [bloc, display group]. Anything not listed is "other". */
const USSR = ["RUS", "UKR", "BLR", "LTU", "LVA", "EST", "MDA", "GEO", "ARM", "AZE", "KAZ"];
const YUGO = ["SRB", "HRV", "SVN", "BIH", "MNE", "MKD", "KOS"];
const NATO = ["GBR", "FRA", "BEL", "NLD", "LUX", "DNK", "NOR", "ISL", "PRT", "ITA", "GRC", "TUR", "ESP", "GRL", "FRO", "IMN", "JEY", "GGY"];
const NEUTRAL = ["SWE", "FIN", "ALD", "AUT", "CHE", "IRL", "ALB", "LIE", "MLT", "CYP", "CYN", "AND", "MCO", "SMR", "VAT"];
const PACT = ["POL", "HUN", "ROU", "BGR", "CZE", "SVK"];

const NAMES = {
  USSR: "СРСР",
  CSK: "Чехословаччина",
  YUG: "Югославія",
  FRG: "ФРН",
  GDR: "НДР",
  WBE: "Західний Берлін",
};

function groupOf(a3) {
  if (USSR.includes(a3)) return { id: "USSR", bloc: "ussr" };
  if (a3 === "CZE" || a3 === "SVK") return { id: "CSK", bloc: "pact" };
  if (YUGO.includes(a3)) return { id: "YUG", bloc: "neutral" };
  if (PACT.includes(a3)) return { id: a3, bloc: "pact" };
  if (NATO.includes(a3)) return { id: a3, bloc: "nato" };
  if (NEUTRAL.includes(a3)) return { id: a3, bloc: "neutral" };
  return { id: a3, bloc: "other" };
}

// 1. Clip + simplify each source with mapshaper.
const clip = (name, extra = []) => {
  const o = join(work, `${name}.json`);
  shaper([
    join(src, `${name}.geojson`),
    "-clip", `bbox=${BBOX.join(",")}`,
    ...extra,
    "-o", o, "format=geojson", "precision=0.001",
  ]);
  return read(o);
};

const countries = clip("ne_50m_admin_0_countries", [
  "-filter", "ADM0_A3 !== 'USA'",
  "-each", "a3=ADM0_A3, uk=NAME_UK",
  "-filter-fields", "a3,uk",
  "-simplify", "62%", "keep-shapes",
]);

// 2. Regroup into 1989 states.
const groups = new Map();
for (const f of countries.features) {
  const { id, bloc } = groupOf(f.properties.a3);
  const g = groups.get(id) ?? { id, bloc, name: NAMES[id] ?? f.properties.uk, parts: [] };
  g.parts.push(f);
  groups.set(id, g);
}

const states = [];
for (const g of groups.values()) {
  let geom =
    g.parts.length === 1 ? g.parts[0] : turf.union(turf.featureCollection(g.parts));
  states.push(turf.feature(geom.geometry, { id: g.id, bloc: g.bloc, name: g.name }));
}

// 3. Split Germany along the inner border.
const frontSrc = readFileSync("src/data/front.ts", "utf8");
const borderBlock = frontSrc.match(/export const innerBorder[^=]*=\s*\[([\s\S]*?)\];/)[1];
const border = [...borderBlock.matchAll(/\[([\d.]+),\s*([\d.]+)\]/g)].map((m) => [
  Number(m[2]),
  Number(m[1]),
]);
const east = turf.polygon([
  [...border, [border.at(-1)[0], 49.5], [16, 49.5], [16, 55.5], [border[0][0], 55.5], border[0]],
]);
const deIdx = states.findIndex((s) => s.properties.id === "DEU");
const de = states[deIdx];
const westBerlin = turf.polygon([
  [
    [13.09, 52.42], [13.12, 52.37], [13.25, 52.38], [13.37, 52.39], [13.45, 52.44],
    [13.42, 52.5], [13.38, 52.55], [13.33, 52.6], [13.22, 52.6], [13.12, 52.56],
    [13.11, 52.49], [13.09, 52.42],
  ],
]);
const gdrRaw = turf.intersect(turf.featureCollection([de, east]));
const gdr = turf.difference(turf.featureCollection([gdrRaw, westBerlin]));
const frg = turf.difference(turf.featureCollection([de, east]));
states.splice(
  deIdx,
  1,
  turf.feature(frg.geometry, { id: "FRG", bloc: "nato", name: NAMES.FRG }),
  turf.feature(gdr.geometry, { id: "GDR", bloc: "pact", name: NAMES.GDR }),
  turf.feature(westBerlin.geometry, { id: "WBE", bloc: "nato", name: NAMES.WBE }),
);

// Label anchors: largest polygon's pole of inaccessibility is overkill; centroid of
// the biggest part is good enough for state names.
for (const s of states) {
  const parts =
    s.geometry.type === "MultiPolygon"
      ? s.geometry.coordinates.map((c) => turf.polygon(c))
      : [turf.polygon(s.geometry.coordinates)];
  const main = parts.sort((a, b) => turf.area(b) - turf.area(a))[0];
  const [lon, lat] = turf.pointOnFeature(main).geometry.coordinates;
  s.properties.label = [Number(lat.toFixed(2)), Number(lon.toFixed(2))];
  s.properties.area = Math.round(turf.area(main) / 1e6);
}

const rivers = clip("ne_50m_rivers_lake_centerlines", [
  "-filter", "scalerank <= 7",
  "-each", "name=name",
  "-filter-fields", "name,scalerank",
  "-simplify", "50%",
]);
const lakes = clip("ne_50m_lakes", ["-filter-fields", "name", "-simplify", "60%"]);
const urban = clip("ne_50m_urban_areas", ["-filter-fields", "", "-simplify", "40%"]);
const shelf = clip("ne_10m_bathymetry_K_200", ["-filter-fields", "", "-simplify", "6%", "keep-shapes"]);
const deep = clip("ne_10m_bathymetry_J_1000", ["-filter-fields", "", "-simplify", "6%", "keep-shapes"]);

const round = (g) =>
  JSON.parse(JSON.stringify(g, (k, v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v)));

const result = round({
  bbox: BBOX,
  states: turf.featureCollection(states),
  rivers: rivers,
  lakes: lakes,
  urban: urban,
  shelf: shelf,
  deep: deep,
});
for (const k of ["rivers", "lakes", "urban", "shelf", "deep"]) {
  delete result[k].bbox;
}
writeFileSync(out, JSON.stringify(result));
console.log(`wrote ${out} (${(JSON.stringify(result).length / 1024).toFixed(0)} KB)`);
