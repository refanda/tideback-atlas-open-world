// TIDEBACK ATLAS — main loop. Cross the whale-back city on foot or by
// scooter, ring the 3 Song Bells in any order, then sing the Storm Eel
// back to sleep. WASD/arrows or click to move in any direction, E mounts
// the scooter, SPACE sings a note, M opens the atlas map.
import { WORLD, DISTRICTS, ROADS, BELLS, LANDMARKS, BOSS, buildScatter, districtAt } from './world.js';
import { makeCamera, drawSeaAndWhale, drawRoads, drawScatter, drawLandmark, drawBellTower, drawDistrictSigns } from './render.js';
import { drawHeroOnFoot, drawHeroOnScooter, drawParkedScooter, drawNpc, drawStormEel, drawNoteShot } from './actors.js';
import { drawQuestChip, drawHeartsAndMode, drawCompass, drawMinimap, drawBigMap, drawTitleBanner, drawVictoryBanner, drawBossBar } from './hud.js';
import { unlockAudio, playBell, playNote, playScooter, playHurt, playVictory } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scatter = buildScatter();
const cam = makeCamera();

const state = {
  hero: { x: 640, y: 1040, faceX: 1, faceY: -0.3, moving: false },
  scooter: { x: 700, y: 1090 },
  riding: false, hp: 5, bells: [false, false, false],
  boss: { x: BOSS.x, y: BOSS.y, hp: BOSS.hp, maxHp: BOSS.hp, awake: false, dead: false },
  shots: [], npcs: [], mapOpen: false, won: false, time: 0,
  questTitle: '♪ RING THE 3 SONG BELLS', questText: 'Cross the whale — foot or scooter!',
  route: [], clickTarget: null, hurtCooldown: 0, districtName: '',
};

// townsfolk walking the road graph in every direction
for (let i = 0; i < 26; i++) {
  const road = ROADS[i % ROADS.length];
  state.npcs.push({
    road, seg: i % (road.length - 1), t: (i * 0.37) % 1, dir: i % 2 ? 1 : -1,
    speed: 0.05 + (i % 5) * 0.012, color: i, phase: i * 1.7, hat: i % 3 === 0, x: 0, y: 0,
  });
}
function npcPos(n) {
  const [x1, y1] = n.road[n.seg], [x2, y2] = n.road[n.seg + 1];
  n.x = x1 + (x2 - x1) * n.t; n.y = y1 + (y2 - y1) * n.t;
}
state.npcs.forEach(npcPos);

const keys = new Set();
addEventListener('keydown', e => {
  unlockAudio();
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === 'e') toggleScooter();
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === ' ') { e.preventDefault(); singNote(); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  if (state.mapOpen) { state.mapOpen = false; return; }
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * 1280 / rect.width;
  const sy = (e.clientY - rect.top) * 800 / rect.height;
  state.clickTarget = {
    x: cam.x + (sx - 640) / cam.scale,
    y: cam.y + (sy - 400) / (cam.scale * 0.84),
  };
});

function toggleScooter() {
  if (state.riding) {
    state.riding = false;
    state.scooter = { x: state.hero.x + 70, y: state.hero.y + 40 };
  } else if (Math.hypot(state.hero.x - state.scooter.x, state.hero.y - state.scooter.y) < 190) {
    state.riding = true; playScooter();
  } else {
    state.clickTarget = { x: state.scooter.x, y: state.scooter.y };
  }
}

function singNote() {
  const h = state.hero;
  state.shots.push({ x: h.x + h.faceX * 60, y: h.y + h.faceY * 60, vx: h.faceX * 620, vy: h.faceY * 620, life: 1.1 });
  playNote();
}

function updateQuest() {
  const rung = state.bells.filter(Boolean).length;
  if (state.won) {
    state.questTitle = '★ THE WHALE SINGS AGAIN';
    state.questText = 'Free roam: every district is yours to cross';
    state.route = [];
  } else if (rung < 3) {
    const next = BELLS[state.bells.findIndex(b => !b)];
    state.questTitle = '♪ RING THE 3 SONG BELLS';
    state.questText = `Next: ${next.name} · ${next.district}`;
    state.route = [[state.hero.x, state.hero.y], [next.x, next.y]];
  } else {
    state.questTitle = '⚡ FACE THE STORM EEL';
    state.questText = 'Sing ♪ at the arena by Headlight Point!';
    state.route = [[state.hero.x, state.hero.y], [BOSS.x - 260, BOSS.y + 60]];
  }
}

function update(dt) {
  state.time += dt;
  const h = state.hero;
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if ((dx || dy) && state.clickTarget) state.clickTarget = null;
  if (!dx && !dy && state.clickTarget) {
    const cx = state.clickTarget.x - h.x, cy = state.clickTarget.y - h.y;
    if (Math.hypot(cx, cy) < 24) state.clickTarget = null;
    else { dx = cx; dy = cy; }
  }
  const len = Math.hypot(dx, dy);
  h.moving = len > 0 && !state.mapOpen;
  if (h.moving) {
    dx /= len; dy /= len;
    h.faceX = dx; h.faceY = dy;
    const sprint = keys.has('shift') ? 1.55 : 1;
    const speed = (state.riding ? 560 : 300) * sprint;
    h.x = Math.max(120, Math.min(WORLD.w - 120, h.x + dx * speed * dt));
    h.y = Math.max(140, Math.min(WORLD.h - 120, h.y + dy * speed * dt));
    if (state.riding && Math.random() < dt * 3) playScooter();
  }
  if (state.riding) state.scooter = { x: h.x, y: h.y };
  // camera follows, looking ahead in facing direction
  const tx = h.x + h.faceX * 130, ty = h.y + h.faceY * 90;
  cam.x += (tx - cam.x) * Math.min(1, dt * 4);
  cam.y += (ty - cam.y) * Math.min(1, dt * 4);
  cam.x = Math.max(520, Math.min(WORLD.w - 520, cam.x));
  cam.y = Math.max(420, Math.min(WORLD.h - 380, cam.y));
  // npcs
  for (const n of state.npcs) {
    n.t += n.dir * n.speed * dt * 3.2;
    if (n.t > 1) { n.t = 1; if (n.seg < n.road.length - 2) { n.seg++; n.t = 0; } else n.dir = -1; }
    if (n.t < 0) { n.t = 0; if (n.seg > 0) { n.seg--; n.t = 1; } else n.dir = 1; }
    npcPos(n);
  }
  // bells: walk or ride into a tower to ring it
  BELLS.forEach((b, i) => {
    if (!state.bells[i] && Math.hypot(h.x - b.x, h.y - b.y) < 150) {
      state.bells[i] = true; playBell(i);
      if (state.bells.every(Boolean)) state.boss.awake = true;
    }
  });
  // boss
  const boss = state.boss;
  if (boss.awake && !boss.dead && Math.hypot(h.x - boss.x, h.y - boss.y) < 430) {
    state.hurtCooldown -= dt;
    if (state.hurtCooldown <= 0 && Math.hypot(h.x - boss.x, h.y - boss.y) < 250) {
      state.hp = Math.max(1, state.hp - 1); state.hurtCooldown = 1.6; playHurt();
    }
  }
  state.shots = state.shots.filter(sh => {
    sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.life -= dt;
    if (boss.awake && !boss.dead && Math.hypot(sh.x - boss.x, sh.y - (boss.y - 120)) < 210) {
      boss.hp -= 1; playBell(2);
      if (boss.hp <= 0) { boss.dead = true; state.won = true; playVictory(); }
      return false;
    }
    return sh.life > 0;
  });
  state.districtName = districtAt(h.x, h.y).name;
  updateQuest();
}

function draw() {
  const t = state.time;
  drawSeaAndWhale(ctx, cam, t);
  drawRoads(ctx, cam, state.route);
  drawScatter(ctx, cam, scatter, t);
  for (const lm of LANDMARKS) drawLandmark(ctx, cam, lm, t);
  BELLS.forEach((b, i) => drawBellTower(ctx, cam, b, state.bells[i], t));
  // actors sorted by depth
  const actors = [
    ...state.npcs.map(n => ({ y: n.y, fn: () => drawNpc(ctx, cam, n, t) })),
    { y: state.hero.y, fn: () => state.riding ? drawHeroOnScooter(ctx, cam, state.hero, t, state.heroBig || 1) : drawHeroOnFoot(ctx, cam, state.hero, t, state.heroBig || 1) },
  ];
  if (!state.riding) actors.push({ y: state.scooter.y - 1, fn: () => drawParkedScooter(ctx, cam, state.scooter, t) });
  if (state.boss.awake || state.showBoss) actors.push({ y: state.boss.y + 40, fn: () => drawStormEel(ctx, cam, state.boss, t) });
  actors.sort((a, b) => a.y - b.y).forEach(a => a.fn());
  for (const sh of state.shots) drawNoteShot(ctx, cam, sh);
  drawDistrictSigns(ctx, cam);
  if (state.mapOpen) { drawBigMap(ctx, state, t); return; }
  if (state.won) drawVictoryBanner(ctx, state);
  else if (state.showTitle) drawTitleBanner(ctx, 'TIDEBACK ATLAS', 'a city on a whale · ring 3 Song Bells ♪');
  else drawQuestChip(ctx, state);
  drawHeartsAndMode(ctx, state);
  if (!state.showTitle) drawCompass(ctx, state.hero);
  drawMinimap(ctx, state);
  if ((state.boss.awake && !state.boss.dead) || state.showBossBar) drawBossBar(ctx, state.boss);
}

// ---- deterministic screenshot staging (?shot=cover|foot|map|boss) ----
function stageShot(name) {
  state.time = 2.4;
  if (name === 'cover') {
    // Hero LARGE on the scooter, diagonal road, districts + landmarks behind.
    state.hero = { x: 1020, y: 900, faceX: 0.86, faceY: -0.42, moving: true };
    state.riding = true; state.heroBig = 1.12;
    state.bells = [true, false, false];
    cam.x = 1260; cam.y = 790; cam.scale = 0.52;
    state.showTitle = true;
  } else if (name === 'foot') {
    // Crossroads proof: hero ON FOOT centre, scooter parked beside, roads
    // leaving in four directions, townsfolk walking each way.
    state.hero = { x: 880, y: 960, faceX: 0.4, faceY: 0.6, moving: true };
    state.riding = false; state.heroBig = 1.1;
    state.scooter = { x: 1030, y: 1020 };
    state.bells = [true, true, false];
    cam.x = 960; cam.y = 920; cam.scale = 0.55;
  } else if (name === 'map') {
    state.hero = { x: 1060, y: 840, faceX: 1, faceY: -0.4, moving: false };
    state.riding = true; state.bells = [true, true, false];
    state.mapOpen = true;
    cam.x = 1300; cam.y = 850; cam.scale = 0.5;
  } else if (name === 'boss') {
    state.hero = { x: 1840, y: 780, faceX: 0.92, faceY: -0.25, moving: true };
    state.riding = true; state.heroBig = 1.05;
    state.bells = [true, true, true];
    state.boss.awake = true; state.boss.hp = 4; state.showBoss = true; state.showBossBar = true;
    state.shots = [
      { x: 1980, y: 720, vx: 0, vy: 0, life: 9 },
      { x: 2060, y: 670, vx: 0, vy: 0, life: 9 },
    ];
    cam.x = 2040; cam.y = 660; cam.scale = 0.57;
  }
  updateQuest();
  if (name === 'cover') { state.questText = 'Next: Garden Bell · SPOUT GARDENS'; }
  draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(shot);
  requestAnimationFrame(() => stageShot(shot));
} else {
  updateQuest();
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!state.mapOpen) update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
