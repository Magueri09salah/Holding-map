import React, { useState, useRef, useEffect, useCallback } from "react";

/*
 ╔════════════════════════════════════════════════════════════════╗
 ║  HOLDING III — Interactive Wayfinding Overlay                  ║
 ║  The ORIGINAL SVG map is loaded untouched via <img>.           ║
 ║  A transparent SVG overlay adds clickable buildings,           ║
 ║  "You Are Here" marker, and animated direction paths.          ║
 ║                                                                ║
 ║  START = Screen behind ROBUST building                         ║
 ║  Dépôt = Direction destination only (not a start point)        ║
 ╚════════════════════════════════════════════════════════════════╝
*/

// ═══════ START POINT (screen behind ROBUST) ═══════
const START_POINT = { x: 400, y: 345 };

// ═══════ ROAD NETWORK WAYPOINTS ═══════
const WAYPOINTS = {
  START: { ...START_POINT },
  // Top-left
  A1: { x: 67, y: 92 },
  A2: { x: 370, y: 92 },
  A3: { x: 404, y: 92 },
  A4: { x: 608, y: 92 },
  A5: { x: 793, y: 92 },
  // Left inner vertical
  B1: { x: 91, y: 120 },
  B2: { x: 91, y: 189 },
  B3: { x: 119, y: 166 },
  B4: { x: 223, y: 166 },
  B5: { x: 223, y: 218 },
  B6: { x: 380, y: 166 },
  B7: { x: 370, y: 218 },
  B8: { x: 380, y: 273 },
  B9: { x: 363, y: 340 },
  B10: { x: 286, y: 308 },
  B11: { x: 91, y: 378 },
  B12: { x: 91, y: 456 },
  B13: { x: 400, y: 415 },
  // Center blocks area
  C1: { x: 404, y: 166 },
  C2: { x: 441, y: 166 },
  C3: { x: 441, y: 265 },
  C4: { x: 608, y: 216 },
  C5: { x: 608, y: 331 },
  C6: { x: 420, y: 360 },
  C7: { x: 400, y: 480 },
  C8: { x: 608, y: 457 },
  C9: { x: 483, y: 331 },
  C10: { x: 483, y: 376 },
  // Main corridor
  D1: { x: 608, y: 595 },
  D2: { x: 659, y: 592 },
  D3: { x: 793, y: 465 },
  D4: { x: 793, y: 598 },
  D5: { x: 789, y: 610 },
  D6: { x: 900, y: 770 },
  // Right side
  E1: { x: 793, y: 139 },
  E2: { x: 1050, y: 120 },
  E3: { x: 1200, y: 120 },
  E4: { x: 1330, y: 120 },
  E5: { x: 1301, y: 465 },
  E6: { x: 964, y: 247 },
  E7: { x: 964, y: 351 },
  E8: { x: 964, y: 455 },
  E9: { x: 1293, y: 247 },
  E10: { x: 1293, y: 351 },
  E11: { x: 1293, y: 455 },
  // Bottom-left buildings
  F1: { x: 395, y: 510 },
  F2: { x: 310, y: 510 },
  F3: { x: 220, y: 510 },
  F4: { x: 150, y: 530 },
  F5: { x: 424, y: 607 },
  F6: { x: 361, y: 614 },
  // Bottom buildings
  G1: { x: 430, y: 620 },
  G2: { x: 500, y: 618 },
  G3: { x: 656, y: 597 },
  G4: { x: 690, y: 760 },
  G5: { x: 600, y: 830 },
  G6: { x: 300, y: 830 },
  G7: { x: 170, y: 830 },
  // East annex area
  H1: { x: 810, y: 560 },
  H2: { x: 907, y: 570 },
  H3: { x: 1013, y: 540 },
  H4: { x: 1122, y: 531 },
  H5: { x: 1152, y: 542 },
  H6: { x: 1288, y: 511 },
  H7: { x: 1220, y: 700 },
  H8: { x: 1319, y: 617 },
  H9: { x: 1350, y: 625 },
};

// ═══════ ROAD CONNECTIONS ═══════
const ROADS = [
  // Top row
  ["START","C7"],["C7","F2"],
  ["START","C7"],["C7","F3"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],["G6","G5"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],["G6","G5"],["G5","D6"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],["G6","G5"],["G5","D6"],["D6","H7"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],["G6","G5"],["G5","D6"],["D6","H7"],["H7","H9"],["H9","E4"],["E4","E3"],
  ["START","C7"],["C7","F4"],["F4","G7"],["G7","G6"],["G6","G5"],["G5","D6"],["D6","H7"],["H7","H9"],["H9","E4"],["E4","E3"],["E3","E2"],
];

// ═══════ BUILDING DEFINITIONS ═══════
const BUILDINGS = [
  {
    id: "as_carrelage", name: "L'AS DU CARRELAGE",
    color: "#c0392b", hoverColor: "#e74c3c",
    center: { x: 300, y: 155 }, nearestWaypoint: "B6",
    shape: "polygon",
    points: "370.2,218 221.2,218 221.2,164.9 114.7,164.9 114.7,188.6 86.7,188.6 86.7,120.5 63.2,120.5 63.2,91.7 370.2,91.7",
  },
  {
    id: "alaq_tech", name: "ALAQ TECHNOLOGY",
    color: "#fbfbfb", hoverColor: "#052d5d",
    center: { x: 300, y: 250 }, nearestWaypoint: "B8",
    shape: "path",  // ← was "polygon"
    d: "M87,189.4h28v-24.1h106.3v52.7h148.9v55.2h-6.7v34.6H87s0-119.5,0-118.4Z",  // ← was "points"
  },
  {
    id: "alaq_al", name: "ALAQ ALUMINUM",
    color: "#1a3c6b", hoverColor: "#2a5090",
    center: { x: 506, y: 154 }, nearestWaypoint: "C2",
    shape: "polygon",
    points: "404.4,91.8 404.4,169.6 440.6,169.6 440.6,215.6 608.1,215.6 608.1,91.8",
  },
  {
    id: "alaq_ps", name: "ALAQ POWER SOLUTION",
    color: "#27643a", hoverColor: "#34a853",
    center: { x: 524, y: 273 }, nearestWaypoint: "C3",
    shape: "rect",
    rect: { x: 440.7, y: 215.5, width: 167.4, height: 115.4 },
  },
  {
    id: "alaq_des", name: "ALAQ DESIGN",
    color: "#1a1a2e", hoverColor: "#2d2d50",
    center: { x: 524, y: 393 }, nearestWaypoint: "C6",
    shape: "rect",
    rect: { x: 440.7, y: 330.9, width: 167.4, height: 125.4 },
  },
  {
    id: "robust", name: "ROBUST",
    color: "#4a2c82", hoverColor: "#6a3cb0",
    center: { x: 300, y: 343 }, nearestWaypoint: "B9",
    shape: "path",
    d: "M252.3,307.8H87v69.6h5.7v.7h270.7v-38.2c0-16.7,0-32.5,0-32h-85.7Z",
  },
  {
    id: "alaq_pt", name: "ALAQ POST TENSION",
    color: "#4a2c82", hoverColor: "#6a3cb0",
    center: { x: 300, y: 420 }, nearestWaypoint: "B13",
    shape: "rect",
    rect: { x: 93.2, y: 378, width: 270.7, height: 78.3 },
  },
  {
    id: "boisNL", name: "Atelier d'ALUMINUM",
    color: "#6d4c1d", hoverColor: "#8a6230",
    center: { x: 1044, y: 195 }, nearestWaypoint: "E2",
    shape: "rect",
    rect: { x: 963.8, y: 144.1, width: 159.6, height: 102.6 },
  },
  {
    id: "boisNR", name: "Atelier du Bois",
    color: "#723d08", hoverColor: "#915010",
    center: { x: 1212, y: 195 }, nearestWaypoint: "E3",
    shape: "rect",
    rect: { x: 1132, y: 144.1, width: 159.6, height: 102.6 },
  },
  // {
  //   id: "boisMid", name: "Atelier du Bois M",
  //   color: "#7a5020", hoverColor: "#9a6830",
  //   center: { x: 1128, y: 303 }, nearestWaypoint: "E6",
  //   shape: "rect",
  //   rect: { x: 964.2, y: 256.4, width: 328.7, height: 94.3 },
  // },
  // {
  //   id: "boisBot", name: "Atelier du Bois B",
  //   color: "#6d4518", hoverColor: "#8a5a28",
  //   center: { x: 1128, y: 407 }, nearestWaypoint: "E7",
  //   shape: "rect",
  //   rect: { x: 964.2, y: 360.4, width: 328.7, height: 94.3 },
  // },
  {
    id: "espace_en", name: "ESPACE ENFANT",
    color: "#5a3d7a", hoverColor: "#7a55a0",
    center: { x: 390, y: 570 }, nearestWaypoint: "F1",
    shape: "polygon",
    points: "360.6,530.1 414.5,530.1 423.6,607.1 361.3,613.5",
  },
  {
    id: "ws", name: "WC",
    color: "#3d6b5a", hoverColor: "#4d8570",
    center: { x: 240, y: 580 }, nearestWaypoint: "F3",
    shape: "polygon",
    points: "202.3,533.2 279.7,532.8 280.3,622.3 205.6,630.9",
  },
  {
    id: "salle_priere", name: "SALLE DU PRIERE",
    color: "#4a7060", hoverColor: "#5a8878",
    center: { x: 320, y: 575 }, nearestWaypoint: "F2",
    shape: "polygon",
    points: "278.3,532.8 361.1,529.9 363.1,613.3 278.3,622.3",
  },
  {
    id: "alaq_rs", name: "ALAQ REAL ESTATE",
    color: "#8b6540", hoverColor: "#a87b55",
    center: { x: 337, y: 730}, nearestWaypoint: "G6",
    shape: "polygon",
    points: "425.9,619.4 218.8,641 232.1,794.3 455.3,771.2",
  },
  {
    id: "as_placo", name: "L'AS DU PLACO",
    color: "#9e3e36", hoverColor: "#c04e45",
    center: { x: 594, y: 688 }, nearestWaypoint: "G5",
    shape: "polygon",
    points: "500.6,618.2 655.6,596.9 689.7,760.1 531.7,779.2",
  },
  {
    id: "Alaq_wall", name: "ALAQ WALL",
    color: "#2c5f6e", hoverColor: "#3a7a8e",
    center: { x: 900, y: 690 }, nearestWaypoint: "D6",
    shape: "path",
    d: "M809.6,596.5l211.4-42.1,29.1,126.1s-209.9,49.3-209.9,47-30.6-131-30.6-131Z"
  },
  {
    id: "seal", name: "SEAL",
    color: "#2a4a6a", hoverColor: "#3a6090",
    center: { x: 1235, y: 580 }, nearestWaypoint: "H7",
    shape: "polygon",
    points: "1151.7,541.9 1288.2,510.5 1319,616.7 1177.3,650.4",
  }
];

// ═══════ ZONE INFO DATA (from Cahier des Charges) ═══════
const ZONES = {
  zone1: {
    name: "Zone 1",
    description: "Zone principale du showroom – Technologies, construction et énergie",
    buildings: ["as_carrelage", "alaq_tech", "robust", "alaq_pt", "alaq_al", "alaq_ps", "alaq_des"],
  },
  zone2: {
    name: "Zone 2",
    description: "Immobilier et aménagement intérieur",
    buildings: ["alaq_rs", "as_placo"],
  },
  zone3: {
    name: "Zone 3",
    description: "Revêtement, peinture et étanchéité",
    buildings: ["Alaq_wall", "seal"],
  },
  zone4: {
    name: "Zone 4",
    description: "Ateliers bois et aluminium",
    buildings: ["boisNR", "boisNL"],
  },
};

function getZoneForBuilding(buildingId) {
  for (const [key, zone] of Object.entries(ZONES)) {
    if (zone.buildings.includes(buildingId)) return zone;
  }
  return null;
}

function getProductsForBuilding(buildingId) {
  return PRODUCT_MAP.filter((p) => p.buildingId === buildingId).map((p) => p.keyword);
}

// ═══════ PRODUCT/SERVICE → BUILDING SEARCH MAP ═══════
const PRODUCT_MAP = [
  // ALAQ POST TENSION
  { keyword: "ancrages au sol", buildingId: "alaq_pt" },
  { keyword: "micropiles", buildingId: "alaq_pt" },
  { keyword: "clous de sol", buildingId: "alaq_pt" },
  { keyword: "boulons de roche", buildingId: "alaq_pt" },
  { keyword: "pré-accompagnement du tunneling", buildingId: "alaq_pt" },
  { keyword: "tunneling", buildingId: "alaq_pt" },
  { keyword: "protection contre les chutes de pierres", buildingId: "alaq_pt" },
  { keyword: "chutes de pierres", buildingId: "alaq_pt" },
  { keyword: "tirants barre", buildingId: "alaq_pt" },
  { keyword: "post tension", buildingId: "alaq_pt" },
  // ALAQ ALUMINUM (Atelier d'ALUMINUM)
  { keyword: "fenêtres", buildingId: "boisNL" },
  { keyword: "fenêtres en aluminium", buildingId: "boisNL" },
  { keyword: "portes-fenêtres", buildingId: "boisNL" },
  { keyword: "baies vitrées", buildingId: "boisNL" },
  { keyword: "verre trempé", buildingId: "boisNL" },
  { keyword: "garde-corps", buildingId: "boisNL" },
  { keyword: "séparation à profil slim", buildingId: "boisNL" },
  { keyword: "profil slim", buildingId: "boisNL" },
  { keyword: "protections solaires", buildingId: "boisNL" },
  { keyword: "portes", buildingId: "boisNL" },
  { keyword: "porte de garage", buildingId: "boisNL" },
  { keyword: "portails", buildingId: "boisNL" },
  { keyword: "clôtures", buildingId: "boisNL" },
  { keyword: "mur rideau", buildingId: "boisNL" },
  { keyword: "carports", buildingId: "boisNL" },
  { keyword: "aluminium", buildingId: "boisNL" },
  // SEAL
  { keyword: "résine de sol", buildingId: "seal" },
  { keyword: "résine", buildingId: "seal" },
  { keyword: "façade", buildingId: "seal" },
  { keyword: "coffrage modulaire", buildingId: "seal" },
  { keyword: "coffrage", buildingId: "seal" },
  { keyword: "étanchéité des murs", buildingId: "seal" },
  { keyword: "étanchéité des sols", buildingId: "seal" },
  { keyword: "étanchéité", buildingId: "seal" },
  // L'AS DU PLACO
  { keyword: "plaques", buildingId: "as_placo" },
  { keyword: "placo", buildingId: "as_placo" },
  { keyword: "structure", buildingId: "as_placo" },
  { keyword: "isolation", buildingId: "as_placo" },
  { keyword: "finition", buildingId: "as_placo" },
  // ALAQ WALL
  { keyword: "peinture", buildingId: "Alaq_wall" },
  { keyword: "papier peint", buildingId: "Alaq_wall" },
  { keyword: "accessoires", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic Emulsion Primer", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic My Home Rich Matt", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic My Home Smooth Silk", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic My Home Smooth Silk", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic Pure Colours Emulsion Matt", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic Pure Colours Enamel Gloss", buildingId: "Alaq_wall" },
  { keyword: "Fenomastic Pure Colours Enamel Matt", buildingId: "Alaq_wall" },
  // ALAQ REAL ESTATE
  { keyword: "location", buildingId: "alaq_rs" },
  { keyword: "vente", buildingId: "alaq_rs" },
  { keyword: "appartement", buildingId: "alaq_rs" },
  { keyword: "immobilier", buildingId: "alaq_rs" },
  // ALAQ POWER SOLUTION
  { keyword: "batteries", buildingId: "alaq_ps" },
  { keyword: "batterie ht", buildingId: "alaq_ps" },
  { keyword: "batterie bt", buildingId: "alaq_ps" },
  { keyword: "mobilité électrique", buildingId: "alaq_ps" },
  { keyword: "panneaux solaires", buildingId: "alaq_ps" },
  { keyword: "solaire", buildingId: "alaq_ps" },
  { keyword: "onduleurs", buildingId: "alaq_ps" },
  // ALAQ TECHNOLOGY
  { keyword: "domotique", buildingId: "alaq_tech" },
  { keyword: "alarme", buildingId: "alaq_tech" },
  { keyword: "vidéosurveillance", buildingId: "alaq_tech" },
  { keyword: "sécurité incendie", buildingId: "alaq_tech" },
  { keyword: "caméra", buildingId: "alaq_tech" },
  { keyword: "sécurité", buildingId: "alaq_tech" },
];

// ═══════ BFS PATHFINDING ═══════
function findPath(startWp, endWp) {
  const adj = {};
  for (const [a, b] of ROADS) {
    if (!adj[a]) adj[a] = [];
    if (!adj[b]) adj[b] = [];
    adj[a].push(b);
    adj[b].push(a);
  }
  const queue = [[startWp]];
  const visited = new Set([startWp]);
  while (queue.length > 0) {
    const path = queue.shift();
    const node = path[path.length - 1];
    if (node === endWp) return path;
    for (const neighbor of adj[node] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return [startWp, endWp];
}

function getRoute(building) {
  const wpIds = findPath("START", building.nearestWaypoint);
  const points = wpIds.map((id) => WAYPOINTS[id]);
  points.push(building.center);
  return points;
}

function buildSvgPath(points) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const curr = points[i];
    if (i < points.length - 1) {
      d += ` L ${curr.x} ${curr.y}`;
    } else {
      const prev = points[i - 1];
      const mx = (prev.x + curr.x) / 2;
      d += ` Q ${mx} ${prev.y}, ${curr.x} ${curr.y}`;
    }
  }
  return d;
}

function pathLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    len += Math.sqrt(dx * dx + dy * dy);
  }
  return len;
}

// ═══════ SUB-COMPONENTS ═══════

function PathArrows({ pathData, color }) {
  const ref = useRef(null);
  const [arrows, setArrows] = useState([]);
  useEffect(() => {
    if (!ref.current) return;
    const p = ref.current;
    const len = p.getTotalLength();
    const arr = [];
    for (let d = 50; d < len - 20; d += 55) {
      const pt = p.getPointAtLength(d);
      const pt2 = p.getPointAtLength(Math.min(d + 2, len));
      const angle = (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180) / Math.PI;
      arr.push({ x: pt.x, y: pt.y, angle });
    }
    setArrows(arr);
  }, [pathData]);
  return (
    <>
      <path ref={ref} d={pathData} fill="none" stroke="none" />
      {arrows.map((a, i) => (
        <polygon key={i} points="-6,-4 6,0 -6,4" fill={color} opacity={0.9}
          transform={`translate(${a.x},${a.y}) rotate(${a.angle})`} />
      ))}
    </>
  );
}

function Traveler({ pathData, color }) {
  return (
    <g>
      <circle r="11" fill={color} opacity="0.15">
        <animateMotion dur="4s" repeatCount="indefinite" path={pathData} />
      </circle>
      <circle r="5" fill={color} opacity="0.95">
        <animateMotion dur="4s" repeatCount="indefinite" path={pathData} />
      </circle>
    </g>
  );
}

function YouAreHere({ x, y }) {
  return (
    <g>
      {[0, 0.7, 1.4].map((delay, i) => (
        <circle key={i} cx={x} cy={y} r="14" fill="none" stroke="#00c8ff" strokeWidth="2.5" opacity="0">
          <animate attributeName="r" from="10" to="38" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" from="0.7" to="0" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
        </circle>
      ))}
      <circle cx={x} cy={y} r="12" fill="#00c8ff" opacity="0.2" />
      <circle cx={x} cy={y} r="7" fill="#00c8ff" />
      <circle cx={x} cy={y} r="2.5" fill="#fff" />
      <g transform={`translate(${x}, ${y - 24})`}>
        <rect x="-48" y="-10" width="96" height="19" rx="9.5" fill="rgba(0,200,255,0.92)" />
        <text x="0" y="3" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800"
          fontFamily="system-ui, sans-serif" letterSpacing="0.5">
          VOTRE EMPLACEMENT
        </text>
      </g>
    </g>
  );
}

function DestinationPin({ x, y, name }) {
  const w = Math.max(name.length * 7 + 24, 80);
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - 26} stroke="#ff4466" strokeWidth="2" strokeDasharray="3 2" />
      <circle cx={x} cy={y - 32} r="11" fill="#ff4466" stroke="#fff" strokeWidth="2" />
      <text x={x} y={y - 28.5} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="system-ui">★</text>
      <g transform={`translate(${x}, ${y - 52})`}>
        <rect x={-w / 2} y="-9" width={w} height="18" rx="9" fill="rgba(255,68,102,0.92)" />
        <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700"
          fontFamily="system-ui, sans-serif">{name}</text>
      </g>
    </g>
  );
}

// ═══════ BUILDING LIST SIDEBAR ═══════
// function Sidebar({ buildings, selected, onSelect, onClear }) {
//   return (
//     <div style={{
//       width: 260, flexShrink: 0,
//       background: "rgba(15,20,35,0.97)",
//       borderRight: "1px solid rgba(255,255,255,0.08)",
//       display: "flex", flexDirection: "column", overflow: "hidden",
//     }}>
//       <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
//         <h2 style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: 0, letterSpacing: 0.6, textTransform: "uppercase" }}>
//           Destinations
//         </h2>
//         <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, margin: "4px 0 0" }}>Tap a building to get directions</p>
//       </div>
//       <div style={{ flex: 1, overflowY: "auto", padding: "6px 8px" }}>
//         {buildings.map((b) => {
//           const isSel = selected?.id === b.id;
//           return (
//             <button key={b.id}
//               onClick={() => isSel ? onClear() : onSelect(b)}
//               style={{
//                 width: "100%", padding: "9px 12px", marginBottom: 3,
//                 border: isSel ? `2px solid ${b.color}` : "2px solid transparent",
//                 borderRadius: 8,
//                 background: isSel ? `${b.color}25` : "rgba(255,255,255,0.02)",
//                 color: "#fff", fontSize: 12.5, cursor: "pointer", textAlign: "left",
//                 display: "flex", alignItems: "center", gap: 9, transition: "all 0.15s",
//               }}
//               onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
//               onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
//             >
//               <div style={{
//                 width: 10, height: 10, borderRadius: 3, flexShrink: 0,
//                 background: b.color, border: isSel ? "2px solid #fff" : "none",
//               }} />
//               <div style={{ flex: 1 }}>
//                 <div style={{ fontWeight: 600 }}>{b.name}</div>
//                 {isSel && <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>✓ Route shown</div>}
//               </div>
//               {isSel && (
//                 <div style={{
//                   width: 18, height: 18, borderRadius: "50%",
//                   background: "rgba(255,255,255,0.1)",
//                   display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9,
//                 }}>✕</div>
//               )}
//             </button>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

function SearchBar({ onSelect, onClear }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  const handleChange = (val) => {
    setQuery(val);
    if (val.trim().length < 2) { setResults([]); setOpen(false); return; }
    const q = val.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const matches = PRODUCT_MAP.filter((p) => {
      const k = p.keyword.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return k.includes(q);
    });
    // Deduplicate by buildingId, keep first match
    const seen = new Set();
    const unique = [];
    for (const m of matches) {
      if (!seen.has(m.buildingId)) {
        seen.add(m.buildingId);
        const bld = BUILDINGS.find((b) => b.id === m.buildingId);
        if (bld) unique.push({ ...m, building: bld });
      }
    }
    setResults(unique);
    setOpen(unique.length > 0);
  };

  const pick = (item) => {
    onSelect(item.building);
    setQuery(item.keyword);
    setOpen(false);
  };

  const clear = () => {
    setQuery("");
    setResults([]);
    setOpen(false);
    onClear();
  };

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ position: "relative" }}>
        <input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Rechercher un produit ou service..."
          style={{
            width: 320, padding: "7px 36px 7px 14px",
            borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)",
            background: "rgba(255,255,255,0.07)", color: "#fff",
            fontSize: 13, outline: "none",
          }}
        />
        {query && (
          <button onClick={clear} style={{
            position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
            background: "none", border: "none", color: "rgba(255,255,255,0.5)",
            cursor: "pointer", fontSize: 14, padding: 0,
          }}>✕</button>
        )}
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, marginTop: 4,
          width: 320, maxHeight: 260, overflowY: "auto",
          background: "rgba(20,28,48,0.97)", border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 8, zIndex: 100, backdropFilter: "blur(12px)",
        }}>
          {results.map((item, i) => (
            <button key={i} onClick={() => pick(item)} style={{
              width: "100%", padding: "10px 14px", border: "none",
              borderBottom: i < results.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              background: "transparent", color: "#fff", cursor: "pointer",
              textAlign: "left", display: "flex", alignItems: "center", gap: 10,
              fontSize: 12.5,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div style={{
                width: 8, height: 8, borderRadius: 2,
                background: item.building.color, flexShrink: 0,
              }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 12 }}>{item.keyword}</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>
                  → {item.building.name}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════ WELCOME SCREEN (Écran d'accueil) ═══════
function WelcomeScreen({ onSearch, onViewPlan }) {
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 200,
      background: "linear-gradient(160deg, #0b1120 0%, #1a2740 50%, #0a0f1a 100%)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* Logo / Identity */}
      <div style={{
        width: 100, height: 100, borderRadius: "50%",
        background: "linear-gradient(135deg, #00c8ff, #0066cc)",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 30, boxShadow: "0 0 60px rgba(0,200,255,0.3)",
      }}>
        <span style={{ color: "#fff", fontSize: 36, fontWeight: 800 }}>A</span>
      </div>

      <h1 style={{
        color: "#fff", fontSize: 38, fontWeight: 700, margin: 0, letterSpacing: 1,
        textAlign: "center",
      }}>
        ALAQ HOLDING
      </h1>
      <p style={{
        color: "rgba(255,255,255,0.5)", fontSize: 18, margin: "12px 0 50px",
        textAlign: "center",
      }}>
        Bienvenue au Showroom — Trouvez facilement votre destination
      </p>

      <div style={{ display: "flex", gap: 20 }}>
        <button onClick={onSearch} style={{
          padding: "18px 44px", borderRadius: 12,
          border: "2px solid rgba(0,200,255,0.5)",
          background: "rgba(0,200,255,0.1)",
          color: "#fff", fontSize: 17, fontWeight: 600,
          cursor: "pointer", transition: "all 0.2s",
          backdropFilter: "blur(8px)",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(0,200,255,0.25)"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(0,200,255,0.1)"}
        >
          🔍 Rechercher un produit / marque
        </button>

        <button onClick={onViewPlan} style={{
          padding: "18px 44px", borderRadius: 12,
          border: "2px solid rgba(255,255,255,0.2)",
          background: "rgba(255,255,255,0.05)",
          color: "#fff", fontSize: 17, fontWeight: 600,
          cursor: "pointer", transition: "all 0.2s",
          backdropFilter: "blur(8px)",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
        >
          🗺️ Voir le plan du showroom
        </button>
      </div>

      <p style={{
        color: "rgba(255,255,255,0.2)", fontSize: 12,
        position: "absolute", bottom: 30,
      }}>
        Touchez l'écran pour commencer
      </p>
    </div>
  );
}

// ═══════ ZONE INFO CARD (Fiche zone) ═══════
function ZoneCard({ building, onShowPath, onClose }) {
  const zone = getZoneForBuilding(building.id);
  const products = getProductsForBuilding(building.id);

  return (
    <div style={{
      position: "absolute", top: 80, right: 20, zIndex: 150,
      width: 300, background: "rgba(15,20,35,0.97)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 12, overflow: "hidden",
      backdropFilter: "blur(16px)",
      boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
    }}>
      {/* Header */}
      <div style={{
        padding: "16px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)",
        background: `${building.color}15`,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: building.color }} />
              <span style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>{building.name}</span>
            </div>
            {zone && (
              <span style={{
                color: "rgba(255,255,255,0.4)", fontSize: 11,
                background: "rgba(255,255,255,0.06)", padding: "2px 8px",
                borderRadius: 4,
              }}>
                {zone.name}
              </span>
            )}
          </div>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.08)", border: "none",
            color: "rgba(255,255,255,0.5)", cursor: "pointer",
            width: 26, height: 26, borderRadius: "50%",
            fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>
        {zone && (
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, margin: "8px 0 0" }}>
            {zone.description}
          </p>
        )}
      </div>

      {/* Products list */}
      {products.length > 0 && (
        <div style={{ padding: "12px 18px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{
            color: "rgba(255,255,255,0.35)", fontSize: 10, fontWeight: 700,
            textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8,
          }}>
            Produits & services
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {products.slice(0, 12).map((p, i) => (
              <span key={i} style={{
                fontSize: 11, color: "rgba(255,255,255,0.6)",
                background: "rgba(255,255,255,0.06)",
                padding: "3px 9px", borderRadius: 5,
              }}>
                {p}
              </span>
            ))}
            {products.length > 12 && (
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", padding: "3px 5px" }}>
                +{products.length - 12} autres
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action button */}
      <div style={{ padding: "14px 18px" }}>
        <button onClick={onShowPath} style={{
          width: "100%", padding: "12px 0", borderRadius: 8,
          border: "none", background: building.color,
          color: "#fff", fontSize: 14, fontWeight: 700,
          cursor: "pointer", transition: "opacity 0.2s",
        }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          🧭 Afficher le chemin
        </button>
      </div>
    </div>
  );
}

// ═══════ INACTIVITY HOOK ═══════
function useInactivityTimer(timeout, onInactive) {
  const timerRef = useRef(null);

  const reset = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(onInactive, timeout);
  }, [timeout, onInactive]);

  useEffect(() => {
    const events = ["mousedown", "mousemove", "touchstart", "touchmove", "keydown"];
    const handler = () => reset();
    events.forEach((e) => window.addEventListener(e, handler));
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reset]);
}

// ═══════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════
export default function MapDirections() {
  const [selected, setSelected] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [routePoints, setRoutePoints] = useState([]);
  const [routePath, setRoutePath] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const [focusSearch, setFocusSearch] = useState(false);
  const [zoneCardBuilding, setZoneCardBuilding] = useState(null);

  const selectBuilding = useCallback((b) => {
    setZoneCardBuilding(b);
    // Also immediately show route
    setSelected(b);
    const pts = getRoute(b);
    setRoutePoints(pts);
    setRoutePath(buildSvgPath(pts));
  }, []);

  const clearRoute = () => { setSelected(null); setRoutePoints([]); setRoutePath(""); };

  // Auto-return to welcome after 60s inactivity
  useInactivityTimer(60000, useCallback(() => {
    setSelected(null); setRoutePoints([]); setRoutePath("");
    setZoneCardBuilding(null);
    setShowWelcome(true);
  }, []));

  const handleEnterSearch = () => { setShowWelcome(false); setFocusSearch(true); };
  const handleEnterPlan = () => { setShowWelcome(false); };

  const walkMinutes = routePoints.length > 1
    ? Math.max(1, Math.ceil(pathLength(routePoints) / 50 * 10 / 1.4 / 60))
    : 0;

  const renderHitArea = (b) => {
    const isHov = hoveredId === b.id;
    const isSel = selected?.id === b.id;
    const fillOpacity = isSel ? 0.22 : isHov ? 0.15 : 0;
    const strokeOpacity = isSel ? 0.8 : isHov ? 0.5 : 0;
    const fill = b.color;
    const stroke = isSel ? "#fff" : b.hoverColor;
    const sw = isSel ? 2.5 : 1.5;
    const props = {
      fill, stroke, strokeWidth: sw,
      fillOpacity, strokeOpacity,
      style: { cursor: "pointer", transition: "all 0.2s", pointerEvents: "all" },
      onClick: () => selectBuilding(b),
      onMouseEnter: () => setHoveredId(b.id),
      onMouseLeave: () => setHoveredId(null),
    };
    if (b.shape === "polygon") return <polygon points={b.points} {...props} />;
    if (b.shape === "rect") return <rect {...b.rect} rx="2" {...props} />;
    if (b.shape === "path") return <path d={b.d} {...props} />;
    return null;
  };

  return (
    <div style={{
      width: "100vw", height: "100vh",
      background: "#0b1120",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      display: "flex", flexDirection: "column", overflow: "hidden",
    }}>

    {showWelcome && (
        <WelcomeScreen onSearch={handleEnterSearch} onViewPlan={handleEnterPlan} />
      )}
      {/* ── HEADER ── */}
      <div style={{
        padding: "10px 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(15,20,35,0.97)",
        borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{
            width: 9, height: 9, borderRadius: "50%",
            background: "#00c8ff", boxShadow: "0 0 12px #00c8ff",
          }} />
          <h1 style={{ color: "#fff", fontSize: 17, fontWeight: 700, margin: 0, letterSpacing: 0.3 }}>
            MAP ALAQ HOLDING
          </h1>
          <SearchBar onSelect={selectBuilding} onClear={clearRoute} />
        </div>
        {selected ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 7,
              background: `${selected.color}22`, border: `1px solid ${selected.color}44`,
              borderRadius: 7, padding: "5px 12px",
            }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: selected.color }} />
              <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{selected.name}</span>
            </div>
            {walkMinutes > 0 && (
              <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>~{walkMinutes} min à pied</span>
            )}
            <button onClick={clearRoute} style={{
              padding: "5px 14px", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 7, background: "rgba(255,255,255,0.05)",
              color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>✕ Clear</button>
          </div>
        ) : (
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 12, margin: 0 }}>
            Click a building on the map or from the list
          </p>
        )}
      </div>

      {/* ── SIDEBAR + MAP ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* <Sidebar buildings={BUILDINGS} selected={selected} onSelect={selectBuilding} onClear={clearRoute} /> */}

        {/* ── MAP CONTAINER ── */}
        <div style={{ flex: 1, position: "relative", overflow: "hidden", background: "#e8e4de" }}>
          {/* ORIGINAL SVG MAP — UNTOUCHED */}
          <img
            src={process.env.PUBLIC_URL + "/map.svg"}
            alt="Holding III Map"
            style={{
              position: "absolute", top: 0, left: 0,
              width: "100%", height: "100%",
              objectFit: "contain", objectPosition: "center",
              pointerEvents: "none",
            }}
            draggable={false}
          />

          {/* TRANSPARENT OVERLAY — directions, clickable areas, markers */}
          <svg
            viewBox="0 0 1536 1024"
            preserveAspectRatio="xMidYMid meet"
            style={{
              position: "absolute", top: 0, left: 0,
              width: "100%", height: "100%",
              pointerEvents: "none",
            }}
          >
            <defs>
              <filter id="glow2">
                <feGaussianBlur stdDeviation="6" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {/* ── CLICKABLE BUILDING HIT AREAS (transparent overlay) ── */}
            <g>
              {BUILDINGS.map((b) => (
                <g key={b.id}>{renderHitArea(b)}</g>
              ))}
            </g>

            {/* ── DIRECTION PATH ── */}
            {selected && routePath && (
              <g style={{ pointerEvents: "none" }}>
                {/* Glow */}
                <path d={routePath} fill="none" stroke={selected.color} strokeWidth={9}
                  strokeLinecap="round" strokeLinejoin="round" opacity={0.15} filter="url(#glow2)" />
                {/* Background dashes */}
                <path d={routePath} fill="none" stroke={selected.color} strokeWidth={4}
                  strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 7" opacity={0.3} />
                {/* Animated draw */}
                <path key={selected.id} d={routePath} fill="none" stroke={selected.color}
                  strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.9}
                  strokeDasharray="2000" strokeDashoffset="2000">
                  <animate attributeName="stroke-dashoffset" from="2000" to="0" dur="1.5s" fill="freeze" />
                </path>
                <PathArrows pathData={routePath} color={selected.color} />
                <Traveler pathData={routePath} color={selected.color} />
                <DestinationPin x={selected.center.x} y={selected.center.y} name={selected.name} />
              </g>
            )}

            {/* ── YOU ARE HERE ── */}
            <YouAreHere x={START_POINT.x} y={START_POINT.y} />
            {/* {Object.entries(WAYPOINTS).map(([id, pt]) => (
              <g key={id}>
                <circle cx={pt.x} cy={pt.y} r="4" fill="black" opacity="1" />
                <text x={pt.x+6} y={pt.y+3} fill="black" fontSize="15">{id}</text>
              </g>
            ))} */}
          </svg>
            {/* ── ZONE INFO CARD ── */}
          {zoneCardBuilding && (
            <ZoneCard
              building={zoneCardBuilding}
              onShowPath={() => {
                selectBuilding(zoneCardBuilding);
              }}
              onClose={() => setZoneCardBuilding(null)}
            />
          )}
        </div>
      </div>

      <style>{`
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>
    </div>
  );
}
