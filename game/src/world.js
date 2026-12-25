// TIDEBACK ATLAS — world data: one whale, five districts, three Song Bells.
// The whole city rides on the back of a colossal tide-whale. Coordinates are
// world units; the camera looks down at a steep isometric-ish angle so roads
// run in every direction and traversal reads at a glance.
export const WORLD = { w: 2600, h: 1700 };

export const DISTRICTS = [
  { id: 'harbor', name: 'TAIL HARBOR', x: 330, y: 1180, r: 330, ground: '#3f9d7a', roof: '#e4572e', sign: '⚓' },
  { id: 'market', name: 'CORAL MARKET', x: 950, y: 900, r: 360, ground: '#57b06a', roof: '#f2a03d', sign: '◆' },
  { id: 'gardens', name: 'SPOUT GARDENS', x: 1450, y: 520, r: 350, ground: '#6fbf5e', roof: '#2e86ab', sign: '✿' },
  { id: 'eye', name: 'EYE OF THE WHALE', x: 1980, y: 980, r: 360, ground: '#4da86e', roof: '#7b4ba8', sign: '◉' },
  { id: 'lighthouse', name: 'HEADLIGHT POINT', x: 2250, y: 380, r: 320, ground: '#5cab72', roof: '#d64550', sign: '✦' },
];

// Road graph: every district connects to at least two neighbours, so the
// player always chooses a route instead of following a corridor.
export const ROADS = [
  [[330, 1180], [640, 1040], [950, 900]],
  [[950, 900], [1200, 700], [1450, 520]],
  [[1450, 520], [1850, 420], [2250, 380]],
  [[950, 900], [1450, 1010], [1980, 980]],
  [[1980, 980], [2180, 680], [2250, 380]],
  [[1450, 520], [1700, 760], [1980, 980]],
  [[330, 1180], [700, 1330], [1200, 1280], [1700, 1180], [1980, 980]],
  [[640, 1040], [900, 1250], [1200, 1280]],
];

export const BELLS = [
  { id: 'bell-market', name: 'Market Bell', x: 950, y: 760, district: 'CORAL MARKET' },
  { id: 'bell-gardens', name: 'Garden Bell', x: 1450, y: 380, district: 'SPOUT GARDENS' },
  { id: 'bell-eye', name: 'Eye Bell', x: 1980, y: 830, district: 'EYE OF THE WHALE' },
];

export const LANDMARKS = [
  { kind: 'lighthouse', name: 'HEADLIGHT', x: 2280, y: 300 },
  { kind: 'eye', name: 'WHALE EYE', x: 2020, y: 1080 },
  { kind: 'windmill', name: 'SPOUT MILL', x: 1330, y: 430 },
  { kind: 'arch', name: 'RIB ARCH', x: 1200, y: 700 },
  { kind: 'ferris', name: 'TIDE WHEEL', x: 820, y: 1020 },
  { kind: 'dock', name: 'TAIL DOCKS', x: 260, y: 1300 },
  { kind: 'arena', name: 'STORM EEL ARENA', x: 2250, y: 620 },
];

export const BOSS = { name: 'THE STORM EEL', x: 2250, y: 620, hp: 12 };

// Deterministic scatter so screenshots are reproducible.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildScatter() {
  const rnd = seededRandom(20261225);
  const houses = [], trees = [], lamps = [], stalls = [];
  for (const d of DISTRICTS) {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, rr = 90 + rnd() * (d.r - 130);
      const x = d.x + Math.cos(a) * rr, y = d.y + Math.sin(a) * rr * 0.78;
      if (Math.hypot(x - d.x, y - d.y) < 120) continue;
      houses.push({ x, y, w: 54 + rnd() * 46, h: 40 + rnd() * 34, roof: d.roof, wall: ['#fff3d6', '#ffe3c2', '#e8f4ff', '#ffe9ec'][Math.floor(rnd() * 4)], district: d.id });
    }
    for (let i = 0; i < 22; i++) {
      const a = rnd() * Math.PI * 2, rr = 60 + rnd() * (d.r - 40);
      trees.push({ x: d.x + Math.cos(a) * rr, y: d.y + Math.sin(a) * rr * 0.78, s: 0.8 + rnd() * 0.9, hue: rnd() });
    }
  }
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [x1, y1] = road[i], [x2, y2] = road[i + 1];
      const steps = Math.floor(Math.hypot(x2 - x1, y2 - y1) / 150);
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        lamps.push({ x: x1 + (x2 - x1) * t + 34, y: y1 + (y2 - y1) * t - 20 });
        if (rnd() > 0.55) trees.push({ x: x1 + (x2 - x1) * t - 60, y: y1 + (y2 - y1) * t + 40, s: 0.9 + rnd() * 0.7, hue: rnd() });
      }
    }
  }
  for (let i = 0; i < 14; i++) stalls.push({ x: 800 + rnd() * 320, y: 830 + rnd() * 190, c: ['#e4572e', '#f2a03d', '#2e86ab', '#d64550'][i % 4] });
  houses.sort((a, b) => a.y - b.y); trees.sort((a, b) => a.y - b.y);
  return { houses, trees, lamps, stalls };
}

export function districtAt(x, y) {
  let best = null, bd = 1e9;
  for (const d of DISTRICTS) { const dist = Math.hypot(x - d.x, y - d.y); if (dist < bd) { bd = dist; best = d; } }
  return best;
}
