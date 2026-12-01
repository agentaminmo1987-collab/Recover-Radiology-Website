// Builds three map style options from OpenStreetMap data (osm.json).
// Source for public/img/map/finding-us-*. Run: node mapgen.cjs (and MW=1000 MH=1000 SUFFIX=-square node mapgen.cjs),
// then render the SVGs at 2x and export WebP/AVIF. osm.json = Overpass export around the clinic, 1 Dec 2026.
const fs = require("fs");
const path = require("path");
const d = require("./osm.json");
const OUT = __dirname;
const b64 = (f) => fs.readFileSync(f).toString("base64");
const MVFP = b64("C:/Dev/mvfp-ems/apps/web/public/brand/mvfp-logo.png");
const UCC = b64("C:/Dev/recover-radiology-web-original/public/img/partners/medicare-ucc.png");
const CKL = b64(__dirname + "/ck-logo/ck-square.png");
const mark = fs.readFileSync("C:/Dev/recover-radiology-web-original/public/brand/mark-colour.png").toString("base64");

const LAT0 = -35.13625, LON0 = 138.52505; // view centre, just off the building
const W = +(process.env.MW || 1600), H = +(process.env.MH || 1000), PXM = 5.2; // pixels per metre
const kx = Math.cos((LAT0 * Math.PI) / 180) * 111320, ky = 110540;
const P = (lat, lon) => [W / 2 + (lon - LON0) * kx * PXM, H / 2 - (lat - LAT0) * ky * PXM];
const pts = (g) => g.map((p) => P(p.lat, p.lon).map((v) => v.toFixed(1)).join(",")).join(" ");
const dpath = (g) => "M" + g.map((p) => P(p.lat, p.lon).map((v) => v.toFixed(1)).join(" ")).join("L");

const ways = d.elements.filter((e) => e.type === "way" && e.geometry);
const roads = ways.filter((e) => e.tags.highway && !["footway", "cycleway", "bus_stop", "path", "steps"].includes(e.tags.highway));
const buildings = ways.filter((e) => e.tags.building);
const parking = ways.filter((e) => e.tags.amenity === "parking");

const MAIN = 554049696, ADJ = 1470219649;
// Recover pin: SA Pathology's Google plus code VG7F+FX (top half of the building).
const RR = P(-35.13618, 138.52492);
// Chemist King: same building, south-west part, as Google shows it.
const CK = P(-35.13638, 138.52484);
const ADJC = P(-35.13622, 138.52528);

const W_M = { primary: 9, primary_link: 6, secondary: 11, secondary_link: 6, residential: 7, unclassified: 7, service: 4.2 };
const rank = (t) => ({ service: 0, residential: 1, unclassified: 1, primary_link: 2, secondary_link: 2, secondary: 3, primary: 4 })[t] ?? 0;
roads.sort((a, b) => rank(a.tags.highway) - rank(b.tags.highway));

// One label per named road: its longest on-screen way, read left to right.
function roadLabels(fill, size, weight, halo) {
  const best = {};
  for (const r of roads) {
    const n = r.tags.name; if (!n || n === "Main South Road") continue;
    const xy = r.geometry.map((p) => P(p.lat, p.lon)).filter(([x, y]) => x > 40 && x < W - 40 && y > 40 && y < H - 40);
    if (xy.length < 2) continue;
    let len = 0; for (let i = 1; i < xy.length; i++) len += Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]);
    if (!best[n] || len > best[n].len) best[n] = { len, xy };
  }
  let out = "", defs = "", i = 0;
  for (const [n, { len, xy }] of Object.entries(best)) {
    const label = n.replace(" Road", " Rd").replace(" Avenue", " Ave").replace(" Street", " St").replace(" Crescent", " Cres").replace(" Drive", " Dr");
    if (len < label.length * size * 0.62 + 30) continue;
    let seq = xy; if (seq[0][0] > seq[seq.length - 1][0]) seq = [...seq].reverse();
    if (Math.abs(seq[0][0] - seq[seq.length - 1][0]) < 5 && seq[0][1] < seq[seq.length - 1][1]) seq = [...seq].reverse();
    const id = "rl" + i++;
    defs += `<path id="${id}" d="M${seq.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}"/>`;
    out += `<text font-size="${size}" font-weight="${weight}" fill="${fill}" stroke="${halo}" stroke-width="4" paint-order="stroke" letter-spacing="0.3"><textPath href="#${id}" startOffset="50%" text-anchor="middle" dy="4">${label}</textPath></text>`;
  }
  return { defs, out };
}

function pin(x, y, s, col) {
  // Teardrop pin, tip at (x,y), with the logo mark in a white disc.
  const r = 34 * s;
  const cy = y - 62 * s;
  return `<g filter="url(#sh)">
    <path d="M${x} ${y} C ${x - 10 * s} ${y - 22 * s}, ${x - r} ${cy + 22 * s}, ${x - r} ${cy} A ${r} ${r} 0 1 1 ${x + r} ${cy} C ${x + r} ${cy + 22 * s}, ${x + 10 * s} ${y - 22 * s}, ${x} ${y} Z" fill="${col}"/>
    <circle cx="${x}" cy="${cy}" r="${r - 6 * s}" fill="#fff"/>
    <image href="data:image/png;base64,${mark}" x="${x - 19 * s}" y="${cy - 21 * s}" width="${38 * s}" height="${42 * s}" preserveAspectRatio="xMidYMid meet"/>
  </g>`;
}
function dot(x, y, col, glyph) {
  return `<g><circle cx="${x}" cy="${y}" r="13" fill="${col}" stroke="#fff" stroke-width="3"/>${glyph(x, y)}</g>`;
}
const cross = (x, y) => `<path d="M${x - 5} ${y}h10M${x} ${y - 5}v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const bag = (x, y) => `<g transform="rotate(-45 ${x} ${y})"><rect x="${x - 7}" y="${y - 3.5}" width="14" height="7" rx="3.5" fill="none" stroke="#fff" stroke-width="2"/><rect x="${x}" y="${y - 3.5}" width="7" height="7" rx="3.5" fill="#fff"/></g>`;
function label(x, y, lines, opts) {
  const { size = 20, fill, halo = "#fff", weight = 600, anchor = "start" } = opts;
  return lines.map((t, i) => `<text x="${x}" y="${y + i * size * 1.2}" font-size="${size}" font-weight="${weight}" fill="${fill}" stroke="${halo}" stroke-width="5" paint-order="stroke" text-anchor="${anchor}">${t}</text>`).join("");
}

function render(theme) {
  const t = theme;
  const rl = roadLabels(t.roadText, 17, 500, t.roadHalo);
  const filteredRoads = t.roadsOnly ? roads.filter((r) => rank(r.tags.highway) >= (t.minRank ?? 0)) : roads;
  const casing = filteredRoads.map((r) => `<path d="${dpath(r.geometry)}" stroke="${t.casing}" stroke-width="${(W_M[r.tags.highway] ?? 5) * PXM + 3}" />`).join("");
  const fill = filteredRoads.map((r) => `<path d="${dpath(r.geometry)}" stroke="${rank(r.tags.highway) >= 3 ? t.majorRoad : t.road}" stroke-width="${(W_M[r.tags.highway] ?? 5) * PXM}" />`).join("");
  const bld = buildings.filter((b) => b.id !== MAIN && b.id !== ADJ).map((b) => `<polygon points="${pts(b.geometry)}" fill="${t.building}" stroke="${t.buildingEdge}" stroke-width="1.5"/>`).join("");
  const park = parking.map((b) => `<polygon points="${pts(b.geometry)}" fill="${t.parking}"/>`).join("");
  const main = buildings.find((b) => b.id === MAIN), adj = buildings.find((b) => b.id === ADJ);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Figtree, 'Segoe UI', system-ui, sans-serif">
  <defs>${rl.defs}<filter id="sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#000" flood-opacity="0.25"/></filter></defs>
  <rect width="${W}" height="${H}" fill="${t.ground}"/>
  ${park}
  ${t.hideOtherBuildings ? "" : bld}
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${casing}${fill}</g>
  <polygon points="${pts(adj.geometry)}" fill="${t.adjFill}" stroke="${t.adjEdge}" stroke-width="2"/>
  <polygon points="${pts(main.geometry)}" fill="${t.mainFill}" stroke="${t.mainEdge}" stroke-width="3"/>
  ${rl.out}
  <text transform="translate(${P(-35.135902,138.52443).join(" ")}) rotate(86)" font-size="17" font-weight="500" fill="${t.roadText}" stroke="${t.roadHalo}" stroke-width="4" paint-order="stroke" text-anchor="middle">Main South Rd</text>
  ${(()=>{const [px,py]=P(-35.136494,138.52526);return `<g><rect x="${px-13}" y="${py-13}" width="26" height="26" rx="6" fill="#3C79B5" stroke="#fff" stroke-width="3"/><text x="${px}" y="${py+6}" font-size="17" font-weight="700" fill="#fff" text-anchor="middle">P</text></g><text x="${px+22}" y="${py+6}" font-size="17" font-weight="600" fill="#2D5C8A" stroke="#fff" stroke-width="5" paint-order="stroke">Parking</text>`})()}
  ${dot(CK[0], CK[1], t.chemist, bag)}
  ${(() => {
    // Chemist King logo card, pointing at the shop (logo from chemistking.com.au).
    const bw = 150, bh = 90, bx = CK[0] - 26 - bw, by = CK[1] - bh / 2;
    return `<g filter="url(#sh)"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="#fff"/></g>
    <path d="M${bx + bw - 1} ${CK[1] - 11}l12 11l-12 11z" fill="#fff"/>
    <image href="data:image/png;base64,${CKL}" x="${bx + 10}" y="${by + 8}" width="${bw - 20}" height="${bh - 16}" preserveAspectRatio="xMidYMid meet"/>`;
  })()}
  ${(() => {
    // Logo card for the building next door: the practice's logo.
    const bx = ADJC[0] + 98, by = ADJC[1] - 56, bw = 200, bh = 112;
    return `<g filter="url(#sh)"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="#fff"/></g>
    <path d="M${bx + 1} ${ADJC[1] - 11}l-12 11l12 11z" fill="#fff"/>
    <image href="data:image/png;base64,${MVFP}" x="${bx + 14}" y="${by + 12}" width="${bw - 28}" height="${bh - 24}" preserveAspectRatio="xMidYMid meet"/>`;
  })()}
  ${pin(RR[0], RR[1], 1.25, t.pin)}
  <g filter="url(#sh)"><rect x="${RR[0] - 170}" y="${RR[1] - 228}" width="340" height="88" rx="16" fill="#fff"/></g>
  <text x="${RR[0]}" y="${RR[1] - 190}" font-size="28" font-weight="700" fill="${t.pinText}" text-anchor="middle">Recover Radiology</text>
  <text x="${RR[0]}" y="${RR[1] - 160}" font-size="17" font-weight="500" fill="${t.subText}" text-anchor="middle">1-7 Doctors Road, Morphett Vale</text>
  <path d="M${RR[0] - 10} ${RR[1] - 141}l10 10l10 -10z" fill="#fff"/>
  <text x="${W - 14}" y="${H - 12}" font-size="13" fill="${t.attrib}" text-anchor="end">Map data © OpenStreetMap contributors</text>
</svg>`;
}

const themes = {
  "a-classic": { ground: "#F1F3F0", building: "#E2E4E0", buildingEdge: "#D5D8D2", parking: "#E8EAE6", road: "#FFFFFF", majorRoad: "#FFFFFF", casing: "#D3D7D0", roadText: "#5E6B52", roadHalo: "#FFFFFF", mainFill: "#DCE6CC", mainEdge: "#4A5E26", adjFill: "#F6C4C7", adjEdge: "#B3242F", chemist: "#3C79B5", chemistText: "#2D5C8A", medical: "#495AD4", medicalText: "#3341A8", pin: "#4A5E26", pinText: "#1B1915", subText: "#4E5A43", attrib: "#7A8270" },
  "b-brand": { ground: "#FBF9F4", building: "#EFEBE1", buildingEdge: "#E6E1D4", parking: "#F3F0E8", road: "#D1E3EF", majorRoad: "#8DBAD8", casing: "#FBF9F4", roadText: "#3B5D75", roadHalo: "#FBF9F4", mainFill: "#4A5E26", mainEdge: "#4A5E26", adjFill: "#D1E3EF", adjEdge: "#8DBAD8", chemist: "#3C79B5", chemistText: "#2D5C8A", medical: "#495AD4", medicalText: "#3341A8", pin: "#4A5E26", pinText: "#1B1915", subText: "#4E5A43", attrib: "#7A8270" },
  "c-simple": { ground: "#FBF9F4", hideOtherBuildings: true, roadsOnly: true, minRank: 0, building: "#EFEBE1", buildingEdge: "#E6E1D4", parking: "#EEEAE0", road: "#E3DFD4", majorRoad: "#C9C3B4", casing: "#FBF9F4", roadText: "#5E6B52", roadHalo: "#FBF9F4", mainFill: "#DCE6CC", mainEdge: "#4A5E26", adjFill: "#E8F1F7", adjEdge: "#8DBAD8", chemist: "#3C79B5", chemistText: "#2D5C8A", medical: "#495AD4", medicalText: "#3341A8", pin: "#4A5E26", pinText: "#1B1915", subText: "#4E5A43", attrib: "#8A8F80" },
};
for (const [n, t] of Object.entries(themes)) fs.writeFileSync(path.join(OUT, `map-${n}${process.env.SUFFIX||""}.svg`), render(t));
console.log("ok");
