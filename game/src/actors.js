// Actors: the hero on foot, the hero on the red scooter, townsfolk walking
// the roads in every direction, and the Storm Eel boss. All drawn large.
import { project, ellipse, rr } from './render.js';

// Hero on foot: teal coat, orange scarf, backpack, walking legs.
export function drawHeroOnFoot(ctx, cam, hero, t, big = 1) {
  const [x, y] = project(cam, hero.x, hero.y);
  const s = cam.scale * 1.55 * big;
  const step = hero.moving ? Math.sin(t * 11) : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 4, 30, 11, 'rgba(0,0,0,0.28)');
  // legs
  ctx.strokeStyle = '#233047'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(-10 + step * 15, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -34); ctx.lineTo(11 - step * 15, -2); ctx.stroke();
  // boots
  ctx.fillStyle = '#e4572e';
  ellipse(ctx, -10 + step * 15, 0, 11, 6, '#e4572e'); ellipse(ctx, 11 - step * 15, 0, 11, 6, '#e4572e');
  // coat body
  ctx.fillStyle = '#0e7c86'; rr(ctx, -24, -92, 48, 64, 18); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -24, -92, 18, 64, 9); ctx.fill();
  // backpack
  ctx.fillStyle = '#f2a03d'; rr(ctx, 12, -86, 24, 42, 10); ctx.fill();
  ctx.fillStyle = '#d64550'; rr(ctx, 16, -80, 16, 14, 5); ctx.fill();
  // arms swinging
  ctx.strokeStyle = '#0e7c86'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-20, -82); ctx.lineTo(-32 - step * 10, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -82); ctx.lineTo(30 + step * 10, -46); ctx.stroke();
  ctx.fillStyle = '#f6c79b';
  ellipse(ctx, -32 - step * 10, -42, 8, 8, '#f6c79b'); ellipse(ctx, 30 + step * 10, -44, 8, 8, '#f6c79b');
  // scarf flowing behind facing
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-6, -96);
  ctx.quadraticCurveTo(-34 - hero.faceX * 22, -88 + Math.sin(t * 7) * 6, -52 - hero.faceX * 30, -70 + Math.sin(t * 7 + 1) * 9);
  ctx.stroke();
  // head + hair + cap
  ellipse(ctx, 0, -112, 23, 24, '#f6c79b');
  ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.arc(0, -120, 23, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e63946'; rr(ctx, -25, -140, 50, 17, 8); ctx.fill();
  ctx.fillRect(8, -128, 30, 7);
  ctx.fillStyle = '#233047';
  ellipse(ctx, -8 + hero.faceX * 5, -110, 3.4, 4.4, '#233047');
  ellipse(ctx, 9 + hero.faceX * 5, -110, 3.4, 4.4, '#233047');
  ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1 + hero.faceX * 5, -100, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

// Hero riding the red scooter: elongated along facing, wheels, headlight,
// wind scarf. This is the vehicle proof frame.
export function drawHeroOnScooter(ctx, cam, hero, t, big = 1) {
  const [x, y] = project(cam, hero.x, hero.y);
  const s = cam.scale * 1.6 * big;
  const ang = Math.atan2(hero.faceY * 0.84, hero.faceX || 0.001);
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 6, 10, 86 * s, 20 * s, 'rgba(0,0,0,0.30)');
  // speed streaks behind
  if (hero.moving) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const bx = -Math.cos(ang) * 105 * s - Math.sin(ang) * i * 26 * s;
      const by = -Math.sin(ang) * 105 * s + Math.cos(ang) * i * 26 * s + 6 * s;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - Math.cos(ang) * 44 * s, by - Math.sin(ang) * 44 * s); ctx.stroke();
    }
  }
  ctx.rotate(ang); ctx.scale(s, s);
  // wheels
  for (const wx of [-58, 62]) {
    ellipse(ctx, wx, 8, 21, 21, '#233047'); ellipse(ctx, wx, 8, 10, 10, '#c8ccd4'); ellipse(ctx, wx, 8, 4, 4, '#5b4636');
  }
  // scooter body
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(-72, 2); ctx.quadraticCurveTo(-78, -30, -38, -34);
  ctx.lineTo(18, -30); ctx.quadraticCurveTo(58, -34, 70, -58);
  ctx.lineTo(84, -52); ctx.quadraticCurveTo(76, -14, 58, 4);
  ctx.lineTo(-30, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.30)';
  ctx.beginPath(); ctx.moveTo(-66, -12); ctx.quadraticCurveTo(-30, -30, 30, -26); ctx.lineTo(30, -16); ctx.quadraticCurveTo(-30, -20, -62, -4); ctx.closePath(); ctx.fill();
  // floorboard + seat
  ctx.fillStyle = '#233047'; rr(ctx, -52, -52, 62, 20, 10); ctx.fill();
  // front shield + handlebar + headlight
  ctx.fillStyle = '#c1273a'; rr(ctx, 52, -86, 22, 48, 10); ctx.fill();
  ctx.strokeStyle = '#233047'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(58, -84); ctx.lineTo(40, -104); ctx.stroke();
  ellipse(ctx, 76, -72, 12, 12, '#ffe66d'); ellipse(ctx, 76, -72, 22, 22, 'rgba(255,230,109,0.28)');
  // delivery crate with a bell emblem
  ctx.fillStyle = '#f2a03d'; rr(ctx, -96, -78, 40, 40, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 26px system-ui'; ctx.textAlign = 'center'; ctx.fillText('♪', -76, -48);
  // rider legs
  ctx.strokeStyle = '#233047'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-14, -78); ctx.lineTo(16, -52); ctx.lineTo(30, -26); ctx.stroke();
  ctx.fillStyle = '#e4572e'; ellipse(ctx, 34, -22, 12, 7, '#e4572e');
  // rider torso leaning forward
  ctx.save(); ctx.translate(-8, -84); ctx.rotate(0.22);
  ctx.fillStyle = '#0e7c86'; rr(ctx, -25, -58, 50, 66, 18); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, -25, -58, 18, 66, 9); ctx.fill();
  ctx.fillStyle = '#f2a03d'; rr(ctx, -46, -50, 24, 42, 10); ctx.fill();
  ctx.restore();
  // arm to handlebar
  ctx.strokeStyle = '#0e7c86'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(8, -128); ctx.lineTo(42, -104); ctx.stroke();
  ellipse(ctx, 43, -103, 8, 8, '#f6c79b');
  // scarf streaming back
  ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-16, -140);
  ctx.quadraticCurveTo(-62, -146 + Math.sin(t * 9) * 8, -104, -126 + Math.sin(t * 9 + 1.4) * 12);
  ctx.stroke();
  // helmet head
  ellipse(ctx, 2, -152, 25, 25, '#f6c79b');
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(2, -156, 27, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-25, -160, 54, 9);
  ctx.fillStyle = '#e63946'; ctx.fillRect(-4, -186, 11, 28);
  ctx.fillStyle = '#233047'; ellipse(ctx, 16, -148, 3.6, 4.6, '#233047');
  ctx.strokeStyle = '#b5651d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(14, -138, 7, 0.1 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ctx.restore();
}

// Parked scooter (when hero is on foot) so both travel modes show together.
export function drawParkedScooter(ctx, cam, pos, t) {
  const fake = { x: pos.x, y: pos.y, faceX: 1, faceY: 0.25, moving: false };
  drawHeroOnScooterParked(ctx, cam, fake, t);
}
function drawHeroOnScooterParked(ctx, cam, hero, t) {
  const [x, y] = project(cam, hero.x, hero.y);
  const s = cam.scale * 1.45;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.2); ctx.scale(s, s);
  ellipse(ctx, 4, 10, 80, 18, 'rgba(0,0,0,0.28)');
  for (const wx of [-56, 60]) { ellipse(ctx, wx, 8, 20, 20, '#233047'); ellipse(ctx, wx, 8, 9, 9, '#c8ccd4'); }
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.moveTo(-70, 2); ctx.quadraticCurveTo(-76, -30, -36, -34); ctx.lineTo(18, -30);
  ctx.quadraticCurveTo(56, -34, 68, -58); ctx.lineTo(82, -52);
  ctx.quadraticCurveTo(74, -14, 56, 4); ctx.lineTo(-28, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#233047'; rr(ctx, -50, -52, 60, 20, 10); ctx.fill();
  ctx.fillStyle = '#c1273a'; rr(ctx, 50, -84, 22, 46, 10); ctx.fill();
  ellipse(ctx, 74, -70, 11, 11, '#ffe66d');
  ctx.fillStyle = '#f2a03d'; rr(ctx, -94, -76, 38, 38, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 24px system-ui'; ctx.textAlign = 'center'; ctx.fillText('♪', -75, -48);
  ctx.strokeStyle = '#233047'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-20, 26); ctx.stroke();
  ctx.restore();
}

const NPC_COLORS = ['#d64550', '#2e86ab', '#f2a03d', '#7b4ba8', '#2e9e57', '#e4572e'];
export function drawNpc(ctx, cam, npc, t) {
  const [x, y] = project(cam, npc.x, npc.y);
  if (x < -60 || x > 1340 || y < -120 || y > 880) return;
  const s = cam.scale * 1.15;
  const step = Math.sin(t * 9 + npc.phase);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 3, 20, 8, 'rgba(0,0,0,0.25)');
  ctx.strokeStyle = '#33415c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-7 + step * 11, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -26); ctx.lineTo(8 - step * 11, -1); ctx.stroke();
  ctx.fillStyle = NPC_COLORS[npc.color % NPC_COLORS.length];
  rr(ctx, -17, -70, 34, 48, 13); ctx.fill();
  ctx.strokeStyle = NPC_COLORS[npc.color % NPC_COLORS.length]; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-14, -62); ctx.lineTo(-23 - step * 7, -34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -62); ctx.lineTo(22 + step * 7, -34); ctx.stroke();
  ellipse(ctx, 0, -86, 17, 18, '#f6c79b');
  ctx.fillStyle = ['#3a2a20', '#6b4423', '#222'][npc.color % 3];
  ctx.beginPath(); ctx.arc(0, -92, 17, Math.PI, 0); ctx.fill();
  if (npc.hat) { ctx.fillStyle = '#ffd94d'; ellipse(ctx, 0, -94, 24, 7, '#ffd94d'); }
  ctx.restore();
}

// The Storm Eel: a huge serpent rearing out of the arena pool.
export function drawStormEel(ctx, cam, boss, t) {
  const [x, y] = project(cam, boss.x, boss.y);
  const s = cam.scale * 1.35;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sway = Math.sin(t * 1.6) * 26;
  // coiled body in the water
  ctx.strokeStyle = '#1d4e6b'; ctx.lineWidth = 58; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-210, 66);
  ctx.quadraticCurveTo(-90, 120, 60, 84); ctx.quadraticCurveTo(190, 52, 230, 96); ctx.stroke();
  ctx.strokeStyle = '#2e86ab'; ctx.lineWidth = 44;
  ctx.beginPath(); ctx.moveTo(-210, 60);
  ctx.quadraticCurveTo(-90, 112, 60, 78); ctx.quadraticCurveTo(190, 46, 230, 90); ctx.stroke();
  // rising neck
  ctx.strokeStyle = '#1d4e6b'; ctx.lineWidth = 64;
  ctx.beginPath(); ctx.moveTo(40, 84);
  ctx.quadraticCurveTo(110 + sway, -60, 66 + sway, -216); ctx.stroke();
  ctx.strokeStyle = '#2e86ab'; ctx.lineWidth = 50;
  ctx.beginPath(); ctx.moveTo(40, 84);
  ctx.quadraticCurveTo(110 + sway, -60, 66 + sway, -216); ctx.stroke();
  ctx.strokeStyle = '#7fd4e8'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(28, 80);
  ctx.quadraticCurveTo(92 + sway, -60, 52 + sway, -204); ctx.stroke();
  // belly rings + lightning stripes
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    const yy = -30 - i * 48, xx = 96 + sway - i * 9;
    ctx.beginPath(); ctx.moveTo(xx - 30, yy); ctx.lineTo(xx - 6, yy + 16); ctx.lineTo(xx - 26, yy + 20); ctx.lineTo(xx + 4, yy + 40); ctx.stroke();
  }
  // fins
  ctx.fillStyle = '#f2a03d';
  for (let i = 0; i < 3; i++) {
    const yy = -70 - i * 58, xx = 118 + sway - i * 12;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 64, yy - 26); ctx.lineTo(xx + 14, yy + 30); ctx.closePath(); ctx.fill();
  }
  // head
  ctx.save(); ctx.translate(58 + sway, -238); ctx.rotate(Math.sin(t * 1.6 + 0.6) * 0.12);
  ctx.fillStyle = '#2e86ab'; ellipse(ctx, 0, 0, 74, 52, '#2e86ab');
  ctx.fillStyle = '#7fd4e8'; ellipse(ctx, -16, 20, 52, 30, '#7fd4e8');
  // open jaw with teeth
  ctx.fillStyle = '#7a1f2b';
  ctx.beginPath(); ctx.moveTo(-66, 12); ctx.quadraticCurveTo(-10, 66, 52, 30);
  ctx.quadraticCurveTo(-6, 26, -66, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) {
    const tx = -54 + i * 19;
    ctx.beginPath(); ctx.moveTo(tx, 18 + (i % 2) * 5); ctx.lineTo(tx + 8, 40); ctx.lineTo(tx + 16, 18); ctx.closePath(); ctx.fill();
  }
  // angry eye + brow
  ellipse(ctx, -26, -22, 17, 17, '#fff'); ellipse(ctx, -30, -22, 8, 9, '#12283f');
  ctx.strokeStyle = '#12283f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-50, -44); ctx.lineTo(-8, -32); ctx.stroke();
  // horns / lightning crest
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.moveTo(6, -46); ctx.lineTo(38, -104); ctx.lineTo(30, -52); ctx.lineTo(58, -92); ctx.lineTo(44, -34); ctx.closePath(); ctx.fill();
  // nostril spark
  ellipse(ctx, -58, -6, 6, 6, '#ffd94d');
  ctx.restore();
  // splash rings
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(30, 92, 120 + i * 52 + Math.sin(t * 3 + i) * 10, 34 + i * 16, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawNoteShot(ctx, cam, shot) {
  const [x, y] = project(cam, shot.x, shot.y);
  ctx.save(); ctx.translate(x, y - 60 * cam.scale);
  ellipse(ctx, 0, 0, 30, 30, 'rgba(255,207,63,0.30)');
  ctx.fillStyle = '#ffcf3f'; ctx.font = '900 44px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('♪', 0, 15);
  ctx.restore();
}
