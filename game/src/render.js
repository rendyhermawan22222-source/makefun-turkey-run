// All of the game's art, drawn in code: the autumn farmyard, Giblet the
// turkey, Farmer Bram, Biscuit the dog, the oven, the knives and the corn.
// No image files — every sprite is a set of canvas paths.

import { LANES, VIEW } from './config.js';
import { FARMER_STATES } from './farmer.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, day, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, day.sky[0]);
  g.addColorStop(0.55, day.sky[1]);
  g.addColorStop(1, day.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 240);
  // Sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 70, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 12 + i * 460) % 1500) - 120;
    const cy = 56 + i * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 7, 50, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant tree line and the red barn on the horizon.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(0, 205, VIEW.width, 35);
  for (let i = 0; i < 8; i++) {
    const tx = 300 + i * 130;
    ctx.beginPath();
    ctx.moveTo(tx, 208);
    ctx.lineTo(tx + 22, 168);
    ctx.lineTo(tx + 44, 208);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#a83232';
  ctx.fillRect(60, 150, 150, 90);
  ctx.beginPath();
  ctx.moveTo(40, 152);
  ctx.lineTo(135, 96);
  ctx.lineTo(230, 152);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BARN', 135, 205);
}

export function drawGround(ctx, route, scrollPx) {
  // The farmyard: route-coloured ground with a worn dirt path across it.
  ctx.fillStyle = route.ground;
  ctx.fillRect(0, 240, VIEW.width, 480);
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(0, 268, VIEW.width, 432);
  ctx.strokeStyle = 'rgba(90,60,20,0.35)';
  ctx.lineWidth = 3;
  for (let lane = 0; lane < LANES.length; lane++) {
    ctx.beginPath();
    ctx.moveTo(0, LANES[lane] + 62);
    ctx.lineTo(VIEW.width, LANES[lane] + 62);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  const off = scrollPx % 120;
  for (let x = -off; x < VIEW.width; x += 120) {
    ctx.fillRect(x, 690, 60, 6);
  }
  // Grass tufts top and bottom of the yard.
  ctx.fillStyle = '#5e8f3e';
  ctx.fillRect(0, 240, VIEW.width, 14);
  ctx.fillRect(0, 700, VIEW.width, 20);
}

export function drawScenery(ctx, scenery) {
  for (const s of scenery) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(s.s, s.s);
    if (s.kind === 'tree') {
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(-6, 0, 12, 40);
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.arc(0, -18, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e08a2e';
      ctx.beginPath();
      ctx.arc(-14, -30, 18, 0, Math.PI * 2);
      ctx.arc(16, -28, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87a22';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();
    } else if (s.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b1f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f7a2a';
      ctx.fillRect(-3, -24, 6, 10);
    } else if (s.kind === 'corn-row') {
      ctx.strokeStyle = '#4e7a2e';
      ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 12, 0);
        ctx.lineTo(i * 12 - 6, -44);
        ctx.stroke();
      }
      ctx.fillStyle = '#e0c23a';
      ctx.beginPath();
      ctx.ellipse(0, -20, 7, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.kind === 'flower') {
      ctx.fillStyle = '#d94f6a';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8 - 8, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(-3, -34, 6, 34);
      ctx.fillRect(-16, -30, 32, 5);
    }
    ctx.restore();
  }
}

export function drawTurkey(ctx, x, y, anim, opts) {
  const bob = Math.sin(anim * 10) * 3;
  const gobble = opts.gobbleMode;
  const hop = opts.hop || 0;
  ctx.save();
  ctx.translate(x, y + bob + hop);
  if (gobble) {
    ctx.shadowColor = '#ffd94d';
    ctx.shadowBlur = 24;
  }
  // Fanned tail feathers.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.fillStyle = i === 0 ? '#6b4423' : '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(-34, -6, 26, 9, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f6ea5';
    ctx.beginPath();
    ctx.arc(-52, -14, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(2, -8, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head and beak (facing right — running away).
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.arc(34, -26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath();
  ctx.ellipse(36, -12, 5, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(46, -28);
  ctx.lineTo(62, -23);
  ctx.lineTo(46, -19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(38, -30, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(39, -30, 2, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  ctx.strokeStyle = '#e08a2e';
  ctx.lineWidth = 4;
  const stride = Math.sin(anim * 12) * 10;
  ctx.beginPath();
  ctx.moveTo(-8, 20);
  ctx.lineTo(-8 + stride, 34);
  ctx.moveTo(10, 20);
  ctx.lineTo(10 - stride, 34);
  ctx.stroke();
  // Invulnerability shimmer.
  if (opts.invulnerable && Math.floor(anim * 8) % 2 === 0) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(0, -6, 44, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawFarmer(ctx, farmer, turkeyX) {
  const x = turkeyX - farmer.gap;
  const y = farmer.y;
  const run = Math.sin(farmer.anim * 11) * 8;
  ctx.save();
  ctx.translate(x, y);
  // Straw hat.
  ctx.fillStyle = '#e0c23a';
  ctx.beginPath();
  ctx.ellipse(0, -58, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -62, 16, Math.PI, 0);
  ctx.fill();
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -44, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(5, -46, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(6, -46, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Moustache and angry brows when chasing.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-8, -36, 16, 4);
  if (farmer.state === FARMER_STATES.CHASE) {
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, -52);
    ctx.lineTo(8, -49);
    ctx.stroke();
  }
  // Overalls.
  ctx.fillStyle = '#3b6ea5';
  roundRect(ctx, -16, -30, 32, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#2c5480';
  ctx.fillRect(-16, -30, 32, 10);
  // Arms pumping.
  ctx.strokeStyle = '#3b6ea5';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-26, -6 + run);
  ctx.moveTo(14, -22);
  ctx.lineTo(26, -6 - run);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-7, 12);
  ctx.lineTo(-7 + run, 34);
  ctx.moveTo(7, 12);
  ctx.lineTo(7 - run, 34);
  ctx.stroke();
  // Carving knife in hand when chasing.
  if (farmer.state === FARMER_STATES.CHASE || farmer.state === FARMER_STATES.SUSPICIOUS) {
    ctx.save();
    ctx.translate(28, -8);
    ctx.rotate(0.7);
    ctx.fillStyle = '#c0c8d0';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(6, 6);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-4, 6, 8, 10);
    ctx.restore();
  }
  if (farmer.state === FARMER_STATES.TIRED) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('huff... puff...', 0, -78);
  }
  ctx.restore();
}

export function drawDog(ctx, dog) {
  if (dog.state === 'resting') return;
  ctx.save();
  ctx.translate(dog.x, dog.y);
  const run = Math.sin(dog.anim * 16) * 6;
  ctx.fillStyle = '#a06a35';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(30, -12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath();
  ctx.ellipse(22, -22, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(40, -14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(34, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a06a35';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-16, 10);
  ctx.lineTo(-16 + run, 26);
  ctx.moveTo(14, 10);
  ctx.lineTo(14 - run, 26);
  ctx.stroke();
  // Wagging tail.
  ctx.strokeStyle = '#a06a35';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-28, -6);
  ctx.quadraticCurveTo(-42, -18 + Math.sin(dog.anim * 10) * 6, -38, -28);
  ctx.stroke();
  if (dog.state === 'telegraph') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WOOF!', 0, -44);
  }
  ctx.restore();
}

export function drawObstacle(ctx, o, time) {
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6a42';
    ctx.fillRect(-23, -46, 8, 56);
    ctx.fillRect(15, -46, 8, 56);
    ctx.fillRect(-26, -40, 52, 7);
    ctx.fillRect(-26, -18, 52, 7);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, -6, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -6, 21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -6, 12, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.kind === 'mud') {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath();
    ctx.ellipse(-12, -4, 14, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(14, 5, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.kind === 'oven') {
    // The oven: the dinner that cooks itself. Heat shimmer above it.
    const wob = Math.sin(time * 6 + o.x) * 3;
    ctx.fillStyle = '#2e2e34';
    roundRect(ctx, -52, -52, 104, 72, 10);
    ctx.fill();
    ctx.fillStyle = '#44454e';
    roundRect(ctx, -44, -44, 88, 30, 6);
    ctx.fill();
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.ellipse(0, -28, 30 + wob, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(0, -28, 18 + wob, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0c8d0';
    ctx.fillRect(-40, 6, 80, 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN • 450°F', 0, -58);
    ctx.fillStyle = 'rgba(255,122,26,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -60, 34 + wob * 2, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y + Math.sin(time * 4 + p.x) * 3);
  if (p.kind === 'corn') {
    ctx.fillStyle = '#e0c23a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a9b2e';
    ctx.beginPath();
    ctx.ellipse(-7, 8, 5, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'feather') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c89a1e';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
  } else if (p.kind === 'sauce') {
    ctx.fillStyle = '#c22e2e';
    roundRect(ctx, -10, -16, 20, 32, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT', 0, 0);
    ctx.fillText('SAUCE', 0, 12);
  }
  ctx.restore();
}

export function drawKnife(ctx, k) {
  if (!k.falling) {
    // Telegraph: the shadow and the glint where the knife will land.
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(k.telegraph * 18);
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(k.x, k.y + 30, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, k.y - 20);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(k.x, k.fallY);
  ctx.rotate(0.12);
  ctx.fillStyle = '#c0c8d0';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(9, 8);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-6, 8, 12, 16);
  ctx.restore();
  if (k.stuck) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 30, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawFork(ctx, fork, time) {
  if (fork.chosen) return;
  const x = fork.x;
  ctx.save();
  ctx.translate(x, 360);
  ctx.fillStyle = 'rgba(20,20,30,0.85)';
  roundRect(ctx, -190, -130, 380, 260, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHOOSE YOUR ESCAPE!', 0, -96);
  ctx.font = 'bold 19px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('1 — THE BARN ROUTE', 0, -52);
  ctx.fillText('2 — THE CORNFIELD', 0, -8);
  ctx.fillText('3 — THE RIVER ROAD', 0, 36);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('Press 1 / 2 / 3 or click a line', 0, 84);
  ctx.fillText('(Up / Down + Enter also works)', 0, 108);
  ctx.restore();
}
