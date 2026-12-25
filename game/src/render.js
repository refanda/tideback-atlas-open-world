// Rendering: steep top-down / isometric-leaning projection. Roads run in
// every direction on screen, buildings extrude upward, and the hero is drawn
// large so character + vehicle read even in a contact-sheet thumbnail.
import { WORLD, DISTRICTS, ROADS, BELLS, LANDMARKS } from './world.js';

export function makeCamera() { return { x: 950, y: 900, scale: 0.62 }; }
export function project(cam, x, y) {
  return [(x - cam.x) * cam.scale + 640, (y - cam.y) * cam.scale * 0.84 + 400];
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawSeaAndWhale(ctx, cam, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#7fd4e8'); g.addColorStop(0.55, '#2e9fc4'); g.addColorStop(1, '#17749e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  // wave sparkles
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173 + Math.sin(t * 0.7 + i) * 14) % 1320) - 20;
    const y = (i * 97) % 800;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 7, x + 46, y); ctx.stroke();
  }
  // whale body: one huge rounded landmass with a tail at lower-left, head right
  const body = [[180, 1320], [420, 760], [900, 430], [1500, 250], [2100, 230], [2480, 430], [2520, 850], [2280, 1250], [1700, 1480], [900, 1520], [420, 1480]];
  ctx.beginPath();
  body.forEach(([x, y], i) => { const [sx, sy] = project(cam, x, y); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
  ctx.closePath();
  ctx.fillStyle = '#2f7d5c'; ctx.fill();
  ctx.lineWidth = 26 * cam.scale; ctx.strokeStyle = '#f4e2b8'; ctx.stroke();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  // tail fluke
  const [tx, ty] = project(cam, 200, 1360);
  ctx.fillStyle = '#256b4e';
  ctx.beginPath(); ctx.moveTo(tx, ty);
  ctx.quadraticCurveTo(tx - 190 * cam.scale, ty - 90 * cam.scale, tx - 250 * cam.scale, ty + 30 * cam.scale);
  ctx.quadraticCurveTo(tx - 110 * cam.scale, ty + 40 * cam.scale, tx, ty + 90 * cam.scale);
  ctx.quadraticCurveTo(tx + 60 * cam.scale, ty + 30 * cam.scale, tx, ty); ctx.fill();
  // district ground discs
  for (const d of DISTRICTS) {
    const [x, y] = project(cam, d.x, d.y);
    ellipse(ctx, x, y, d.r * cam.scale, d.r * cam.scale * 0.8, d.ground);
    ellipse(ctx, x, y, d.r * cam.scale * 0.72, d.r * cam.scale * 0.58, 'rgba(255,255,255,0.10)');
  }
}

export function drawRoads(ctx, cam, route) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const road of ROADS) {
    for (const [w, c] of [[54, '#c9a86a'], [44, '#f0dcb2']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w * cam.scale; ctx.beginPath();
      road.forEach(([x, y], i) => { const [sx, sy] = project(cam, x, y); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
      ctx.stroke();
    }
    // centre dashes prove the route direction
    ctx.strokeStyle = 'rgba(146,104,52,0.55)'; ctx.lineWidth = 4 * cam.scale + 1;
    ctx.setLineDash([16, 18]); ctx.beginPath();
    road.forEach(([x, y], i) => { const [sx, sy] = project(cam, x, y); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  if (route && route.length > 1) {
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 9; ctx.setLineDash([2, 20]); ctx.lineCap = 'round';
    ctx.beginPath();
    route.forEach(([x, y], i) => { const [sx, sy] = project(cam, x, y); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
    ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawHouse(ctx, cam, h) {
  const [x, y] = project(cam, h.x, h.y);
  const w = h.w * cam.scale, d = h.h * cam.scale * 0.8, lift = 34 * cam.scale;
  if (x < -140 || x > 1420 || y < -140 || y > 940) return;
  ellipse(ctx, x + 8, y + d * 0.55, w * 0.62, d * 0.34, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = h.wall; ctx.fillRect(x - w / 2, y - lift, w, d + lift * 0.4);
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(x + w * 0.18, y - lift, w * 0.32, d + lift * 0.4);
  // pyramid roof
  ctx.fillStyle = h.roof; ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - lift); ctx.lineTo(x, y - lift - w * 0.52);
  ctx.lineTo(x + w * 0.62, y - lift); ctx.lineTo(x, y - lift + d * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - lift); ctx.lineTo(x, y - lift - w * 0.52);
  ctx.lineTo(x, y - lift + d * 0.42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b4636'; ctx.fillRect(x - w * 0.1, y + d * 0.18, w * 0.2, d * 0.5);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - w * 0.36, y - lift * 0.45, w * 0.18, d * 0.3);
  ctx.fillRect(x + w * 0.2, y - lift * 0.45, w * 0.18, d * 0.3);
}

function drawTree(ctx, cam, tr, t) {
  const [x, y] = project(cam, tr.x, tr.y);
  if (x < -80 || x > 1360 || y < -80 || y > 880) return;
  const s = tr.s * cam.scale;
  ellipse(ctx, x + 6, y + 4, 26 * s, 10 * s, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = '#7a5230'; ctx.fillRect(x - 4 * s, y - 26 * s, 8 * s, 28 * s);
  const greens = ['#1e7a46', '#2e9e57', '#57b06a'];
  ellipse(ctx, x, y - 48 * s, 34 * s, 30 * s, greens[Math.floor(tr.hue * 3) % 3]);
  ellipse(ctx, x - 20 * s, y - 34 * s, 22 * s, 19 * s, greens[(Math.floor(tr.hue * 3) + 1) % 3]);
  ellipse(ctx, x + 20 * s, y - 36 * s, 23 * s, 20 * s, greens[(Math.floor(tr.hue * 3) + 2) % 3]);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ellipse(ctx, x - 10 * s, y - 58 * s, 12 * s, 8 * s, 'rgba(255,255,255,0.25)');
}

export function drawScatter(ctx, cam, scatter, t) {
  for (const st of scatter.stalls) {
    const [x, y] = project(cam, st.x, st.y); const s = cam.scale;
    if (x < -90 || x > 1370 || y < -90 || y > 890) continue;
    ctx.fillStyle = '#8a6238'; ctx.fillRect(x - 30 * s, y - 8 * s, 60 * s, 30 * s);
    ctx.fillStyle = st.c; ctx.beginPath();
    ctx.moveTo(x - 38 * s, y - 10 * s); ctx.lineTo(x, y - 44 * s); ctx.lineTo(x + 38 * s, y - 10 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 14 * s - 3 * s, y - 26 * s + Math.abs(i) * 5 * s, 6 * s, 16 * s);
  }
  const items = [
    ...scatter.houses.map(h => ({ y: h.y, fn: () => drawHouse(ctx, cam, h) })),
    ...scatter.trees.map(tr => ({ y: tr.y, fn: () => drawTree(ctx, cam, tr, t) })),
  ].sort((a, b) => a.y - b.y);
  for (const it of items) it.fn();
  for (const lamp of scatter.lamps) {
    const [x, y] = project(cam, lamp.x, lamp.y); const s = cam.scale;
    if (x < -40 || x > 1320 || y < -60 || y > 860) continue;
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 4 * s + 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 44 * s); ctx.stroke();
    ellipse(ctx, x, y - 50 * s, 9 * s + 2, 9 * s + 2, '#ffd94d');
    ellipse(ctx, x, y - 50 * s, 18 * s, 18 * s, 'rgba(255,217,77,0.22)');
  }
}

export function drawLandmark(ctx, cam, lm, t) {
  const [x, y] = project(cam, lm.x, lm.y); const s = cam.scale;
  if (x < -260 || x > 1540 || y < -320 || y > 1000) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lm.kind === 'lighthouse') {
    ellipse(ctx, 0, 10, 74, 24, 'rgba(0,0,0,0.2)');
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#e63946' : '#ffffff'; ctx.fillRect(-30 + i * 2, -250 + i * 50, 60 - i * 4, 52); }
    ctx.fillStyle = '#233047'; ctx.fillRect(-36, -292, 72, 44);
    ellipse(ctx, 0, -270, 20, 20, '#ffe66d');
    ctx.fillStyle = 'rgba(255,230,109,0.30)';
    ctx.beginPath(); ctx.moveTo(0, -270); ctx.lineTo(340, -350 + Math.sin(t) * 40); ctx.lineTo(340, -180 + Math.sin(t) * 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#233047'; ctx.beginPath(); ctx.moveTo(-44, -292); ctx.lineTo(0, -344); ctx.lineTo(44, -292); ctx.closePath(); ctx.fill();
  } else if (lm.kind === 'eye') {
    ellipse(ctx, 0, 0, 190, 118, '#f7ead2'); ellipse(ctx, 0, 0, 168, 100, '#ffffff');
    ellipse(ctx, 0, 0, 96, 84, '#2e86ab'); ellipse(ctx, 0, 0, 52, 56, '#12283f');
    ellipse(ctx, -24, -30, 20, 14, 'rgba(255,255,255,0.9)');
    ctx.strokeStyle = '#256b4e'; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, 190, 118, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  } else if (lm.kind === 'windmill') {
    ellipse(ctx, 0, 8, 56, 18, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-18, -190); ctx.lineTo(18, -190); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e86ab'; ctx.beginPath(); ctx.moveTo(-26, -190); ctx.lineTo(0, -238); ctx.lineTo(26, -190); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(0, -196); ctx.rotate(t * 0.9);
    ctx.fillStyle = '#f2a03d';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-7, -118, 14, 112); }
    ctx.restore(); ellipse(ctx, 0, -196, 13, 13, '#233047');
  } else if (lm.kind === 'arch') {
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 30, 150, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 6;
    for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 132, 30 + Math.sin(a) * 132); ctx.lineTo(Math.cos(a) * 168, 30 + Math.sin(a) * 168); ctx.stroke(); }
  } else if (lm.kind === 'ferris') {
    ctx.strokeStyle = '#233047'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-70, 40); ctx.lineTo(0, -120); ctx.lineTo(70, 40); ctx.stroke();
    ctx.save(); ctx.translate(0, -130); ctx.rotate(t * 0.25);
    ctx.strokeStyle = '#d64550'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, cx = Math.cos(a) * 118, cy = Math.sin(a) * 118;
      ctx.strokeStyle = 'rgba(35,48,71,0.6)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.fillStyle = ['#f2a03d', '#2e86ab', '#57b06a', '#e4572e'][i % 4];
      rr(ctx, cx - 17, cy - 6, 34, 30, 8); ctx.fill();
    }
    ctx.restore(); ellipse(ctx, 0, -130, 15, 15, '#ffd94d');
  } else if (lm.kind === 'dock') {
    ctx.fillStyle = '#8a6238'; ctx.fillRect(-160, -14, 320, 34);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 9; i++) ctx.fillRect(-150 + i * 36, -14, 5, 34);
    for (const bx of [-110, 30, 130]) {
      ctx.fillStyle = '#e4572e'; ctx.beginPath();
      ctx.moveTo(bx - 44, 44); ctx.lineTo(bx + 44, 44); ctx.lineTo(bx + 26, 74); ctx.lineTo(bx - 26, 74); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(bx, 44); ctx.lineTo(bx, -46); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath();
      ctx.moveTo(bx, -46); ctx.lineTo(bx + 38, 34); ctx.lineTo(bx, 34); ctx.closePath(); ctx.fill();
    }
  } else if (lm.kind === 'arena') {
    ellipse(ctx, 0, 0, 230, 150, '#3d5a80'); ellipse(ctx, 0, 0, 205, 130, '#4f83b8');
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 60 + i * 36, 38 + i * 24, 0, 0.3, 2.4); ctx.stroke(); }
    ctx.fillStyle = '#233047';
    for (const px of [-215, 215]) { ctx.fillRect(px - 12, -120, 24, 150); ellipse(ctx, px, -132, 20, 20, '#ffd94d'); }
  }
  ctx.restore();
}

export function drawBellTower(ctx, cam, bell, rung, t) {
  const [x, y] = project(cam, bell.x, bell.y); const s = cam.scale;
  if (x < -160 || x > 1440 || y < -300 || y > 960) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 8, 62, 20, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(-34, -170, 68, 172);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(8, -170, 26, 172);
  ctx.fillStyle = '#233047'; ctx.fillRect(-16, -52, 32, 54);
  ctx.fillStyle = rung ? '#ffd94d' : '#c8ccd4';
  ctx.beginPath(); ctx.moveTo(-52, -170); ctx.lineTo(0, -244); ctx.lineTo(52, -170); ctx.closePath(); ctx.fill();
  // the bell itself, swinging when rung
  ctx.save(); ctx.translate(0, -176); ctx.rotate(rung ? Math.sin(t * 6) * 0.35 : 0.06);
  ctx.fillStyle = rung ? '#ffcf3f' : '#9aa3ad';
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-30, 26, -34, 58);
  ctx.lineTo(34, 58); ctx.quadraticCurveTo(30, 26, 8, 0); ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 66, 10, 10, '#8a6238'); ctx.restore();
  if (rung) {
    ctx.strokeStyle = 'rgba(255,207,63,0.85)'; ctx.lineWidth = 6;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(0, -150, 44 + i * 30 + Math.sin(t * 4) * 6, -0.6, Math.PI + 0.6); ctx.stroke(); }
    ctx.fillStyle = '#ffcf3f'; ctx.font = '900 54px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('♪', 66, -210 + Math.sin(t * 3) * 8); ctx.fillText('♫', -72, -186 + Math.cos(t * 3) * 8);
  }
  ctx.restore();
  // name plate
  ctx.font = `900 ${Math.max(15, 24 * s)}px system-ui`; ctx.textAlign = 'center';
  const label = (rung ? '✓ ' : '♪ ') + bell.name.toUpperCase();
  const w = ctx.measureText(label).width + 26;
  ctx.fillStyle = rung ? 'rgba(20,90,50,0.92)' : 'rgba(20,32,52,0.92)';
  rr(ctx, x - w / 2, y + 14 * s, w, 32, 16); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + 14 * s + 23);
}

export function drawDistrictSigns(ctx, cam) {
  for (const d of DISTRICTS) {
    const [x, y] = project(cam, d.x, d.y + d.r * 0.62);
    if (x < -160 || x > 1440 || y < -60 || y > 860) continue;
    ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
    const label = `${d.sign} ${d.name}`;
    const w = ctx.measureText(label).width + 30;
    ctx.fillStyle = 'rgba(18,38,54,0.88)'; rr(ctx, x - w / 2, y - 17, w, 34, 17); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(label, x, y + 7);
  }
}

export { rr, ellipse };
