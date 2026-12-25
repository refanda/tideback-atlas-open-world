// HUD: lean quest chip, hearts, mode badge, compass, minimap, and the big
// atlas map (M) that matches the world — whale outline, districts, route.
import { WORLD, DISTRICTS, ROADS, BELLS, LANDMARKS } from './world.js';
import { rr, ellipse } from './render.js';

export function drawQuestChip(ctx, state) {
  const rung = state.bells.filter(Boolean).length;
  ctx.save();
  ctx.fillStyle = 'rgba(16,34,52,0.92)'; rr(ctx, 22, 20, 470, 96, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffcf3f'; ctx.font = '900 25px system-ui';
  ctx.fillText(state.questTitle, 44, 56);
  ctx.fillStyle = '#fff'; ctx.font = '700 21px system-ui';
  ctx.fillText(state.questText, 44, 88);
  // bell pips
  for (let i = 0; i < 3; i++) {
    const x = 408 + i * 0; // pips drawn at right edge below
    void x;
  }
  for (let i = 0; i < 3; i++) {
    const cx = 386 + i * 38, cy = 46;
    ellipse(ctx, cx, cy, 16, 16, state.bells[i] ? '#ffcf3f' : 'rgba(255,255,255,0.22)');
    ctx.fillStyle = state.bells[i] ? '#7a4d00' : 'rgba(255,255,255,0.75)';
    ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(state.bells[i] ? '✓' : '♪', cx, cy + 7);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '800 16px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(`SONG BELLS ${rung}/3`, 472, 106);
  ctx.restore();
}

export function drawHeartsAndMode(ctx, state) {
  ctx.save();
  // hearts top-right
  for (let i = 0; i < 5; i++) {
    const x = 1128 + i * 30, y = 44;
    ctx.font = '900 27px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = i < state.hp ? '#ff5d73' : 'rgba(255,255,255,0.35)';
    ctx.fillText('♥', x, y);
  }
  // travel mode badge: proves foot vs vehicle at a glance
  const label = state.riding ? '🛵 SCOOTER · E = ON FOOT' : '👣 ON FOOT · E = SCOOTER';
  ctx.font = '900 20px system-ui';
  const w = ctx.measureText(label).width + 36;
  ctx.fillStyle = state.riding ? 'rgba(193,39,58,0.94)' : 'rgba(14,124,134,0.94)';
  rr(ctx, 1280 - 22 - w, 62, w, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.fillText(label, 1280 - 22 - w / 2, 89);
  // controls footer, small
  ctx.font = '700 17px system-ui'; ctx.textAlign = 'left';
  const foot = 'WASD / CLICK move · SHIFT sprint · SPACE sing ♪ · M map';
  const fw = ctx.measureText(foot).width + 32;
  ctx.fillStyle = 'rgba(16,34,52,0.78)'; rr(ctx, 22, 800 - 52, fw, 34, 17); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillText(foot, 38, 800 - 29);
  ctx.restore();
}

export function drawCompass(ctx, hero) {
  ctx.save(); ctx.translate(640, 52);
  ellipse(ctx, 0, 0, 34, 34, 'rgba(16,34,52,0.90)');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff5d73'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('N', 0, -14);
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '800 13px system-ui';
  ctx.fillText('S', 0, 26); ctx.fillText('W', -22, 5); ctx.fillText('E', 22, 5);
  const a = Math.atan2(hero.faceY, hero.faceX);
  ctx.save(); ctx.rotate(a);
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(6, -7); ctx.lineTo(6, 7); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.restore();
}

function mapXY(x, y, box) {
  return [box.x + (x / WORLD.w) * box.w, box.y + (y / WORLD.h) * box.h];
}

export function drawMinimap(ctx, state) {
  const box = { x: 1280 - 22 - 252, y: 800 - 22 - 176, w: 252, h: 176 };
  ctx.save();
  ctx.fillStyle = 'rgba(23,116,158,0.95)'; rr(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 16, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  // whale silhouette
  ctx.fillStyle = '#2f7d5c'; ctx.beginPath();
  ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w * 0.46, box.h * 0.40, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f0dcb2'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => { const [mx, my] = mapXY(x, y, box); i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
    ctx.stroke();
  }
  for (const d of DISTRICTS) {
    const [mx, my] = mapXY(d.x, d.y, box);
    ellipse(ctx, mx, my, 9, 9, d.roof);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.stroke();
  }
  BELLS.forEach((b, i) => {
    const [mx, my] = mapXY(b.x, b.y, box);
    ctx.fillStyle = state.bells[i] ? '#2e9e57' : '#ffcf3f';
    ctx.font = '900 17px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(state.bells[i] ? '✓' : '♪', mx, my - 12);
  });
  const [hx, hy] = mapXY(state.hero.x, state.hero.y, box);
  ellipse(ctx, hx, hy, 10, 10, '#e63946');
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('TIDEBACK MAP', box.x + 2, box.y + 18);
  ctx.restore();
}

// The big atlas: opened with M, and the star of screenshot 3.
export function drawBigMap(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,30,48,0.72)'; ctx.fillRect(0, 0, 1280, 800);
  const box = { x: 130, y: 96, w: 1020, h: 560 };
  ctx.fillStyle = '#17749e'; rr(ctx, box.x - 18, box.y - 58, box.w + 36, box.h + 116, 28); ctx.fill();
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 40px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('🗺  TIDEBACK ATLAS', box.x, box.y - 14);
  ctx.font = '800 21px system-ui'; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'right';
  const rung = state.bells.filter(Boolean).length;
  ctx.fillText(`SONG BELLS ${rung}/3`, box.x + box.w, box.y - 14);
  // sea sparkles + whale body
  ctx.fillStyle = '#2f7d5c'; ctx.beginPath();
  ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w * 0.475, box.h * 0.44, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f4e2b8'; ctx.lineWidth = 12; ctx.stroke();
  // tail + eye on the map so it matches the world
  const [ex, ey] = mapXY(2020, 1080, box);
  ellipse(ctx, ex, ey, 44, 32, '#fff'); ellipse(ctx, ex, ey, 24, 22, '#2e86ab'); ellipse(ctx, ex, ey, 12, 13, '#12283f');
  // districts
  for (const d of DISTRICTS) {
    const [mx, my] = mapXY(d.x, d.y, box);
    ellipse(ctx, mx, my, d.r / WORLD.w * box.w, d.r / WORLD.h * box.h * 0.86, d.ground);
  }
  // roads
  ctx.strokeStyle = '#f0dcb2'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => { const [mx, my] = mapXY(x, y, box); i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
    ctx.stroke();
  }
  // golden route to the next objective
  if (state.route && state.route.length > 1) {
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 7; ctx.setLineDash([2, 17]);
    ctx.beginPath();
    state.route.forEach(([x, y], i) => { const [mx, my] = mapXY(x, y, box); i ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // landmarks
  ctx.textAlign = 'center';
  for (const lm of LANDMARKS) {
    const [mx, my] = mapXY(lm.x, lm.y, box);
    const icon = { lighthouse: '✦', eye: '◉', windmill: '✿', arch: '∩', ferris: '◎', dock: '⚓', arena: '⚡' }[lm.kind];
    ellipse(ctx, mx, my, 17, 17, 'rgba(16,34,52,0.92)');
    ctx.fillStyle = '#ffcf3f'; ctx.font = '900 19px system-ui'; ctx.fillText(icon, mx, my + 7);
    ctx.font = '900 16px system-ui';
    const w = ctx.measureText(lm.name).width + 18;
    ctx.fillStyle = 'rgba(16,34,52,0.88)'; rr(ctx, mx - w / 2, my + 20, w, 25, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(lm.name, mx, my + 38);
  }
  // district names big
  for (const d of DISTRICTS) {
    const [mx, my] = mapXY(d.x, d.y, box);
    ctx.font = '900 24px system-ui';
    const w = ctx.measureText(d.name).width + 26;
    ctx.fillStyle = 'rgba(255,255,255,0.94)'; rr(ctx, mx - w / 2, my - 96, w, 34, 17); ctx.fill();
    ctx.fillStyle = '#17324a'; ctx.fillText(d.name, mx, my - 72);
  }
  // bells with state
  BELLS.forEach((b, i) => {
    const [mx, my] = mapXY(b.x, b.y, box);
    const pulse = state.bells[i] ? 0 : Math.sin(t * 5) * 4;
    ellipse(ctx, mx, my, 24 + pulse, 24 + pulse, state.bells[i] ? '#2e9e57' : '#ffcf3f');
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, 24 + pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = state.bells[i] ? '#fff' : '#7a4d00'; ctx.font = '900 25px system-ui';
    ctx.fillText(state.bells[i] ? '✓' : '♪', mx, my + 9);
  });
  // hero marker: you are here
  const [hx, hy] = mapXY(state.hero.x, state.hero.y, box);
  ellipse(ctx, hx, hy, 26 + Math.sin(t * 5) * 4, 26 + Math.sin(t * 5) * 4, 'rgba(230,57,70,0.35)');
  ellipse(ctx, hx, hy, 15, 15, '#e63946');
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '900 19px system-ui';
  const yw = ctx.measureText('YOU ARE HERE').width + 24;
  ctx.fillStyle = '#e63946'; rr(ctx, hx - yw / 2, hy - 58, yw, 30, 15); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText('YOU ARE HERE', hx, hy - 37);
  // footer quest line
  ctx.font = '800 22px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.fillText(state.questText + '   ·   M / CLICK to close', 640, box.y + box.h + 42);
  ctx.restore();
}

export function drawTitleBanner(ctx, title, sub) {
  ctx.save();
  ctx.font = '900 64px system-ui';
  const w = ctx.measureText(title).width + 64;
  ctx.fillStyle = 'rgba(16,34,52,0.92)'; rr(ctx, 640 - w / 2, 26, w, 104, 26); ctx.fill();
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(title, 640, 88);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 22px system-ui'; ctx.fillText(sub, 640, 118);
  ctx.restore();
}

export function drawVictoryBanner(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,34,52,0.92)'; rr(ctx, 290, 24, 700, 128, 28); ctx.fill();
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf3f'; ctx.font = '900 58px system-ui';
  ctx.fillText('★ VICTORY! ★', 640, 88);
  ctx.fillStyle = '#fff'; ctx.font = '800 24px system-ui';
  ctx.fillText('The Storm Eel sleeps · all 3 Song Bells ring ♪♪♪', 640, 126);
  ctx.restore();
}

export function drawBossBar(ctx, boss) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,34,52,0.92)'; rr(ctx, 340, 716, 600, 58, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 22px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('⚡ THE STORM EEL', 364, 752);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, 590, 732, 322, 22, 11); ctx.fill();
  ctx.fillStyle = '#ff5d73'; rr(ctx, 590, 732, 322 * Math.max(0, boss.hp) / boss.maxHp, 22, 11); ctx.fill();
  ctx.restore();
}
