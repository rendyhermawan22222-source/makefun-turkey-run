// HUD and screens: the title screen, the in-run HUD (score, distance,
// lives, stamina, day, Thanksgiving countdown), the day-complete card,
// pause, and the two end screens (caught / escaped) with restart and the
// high-score table. Buttons are hit-tested by main.js.

import { VIEW, GAME_NAME, GAME_SUBTITLE, CHARACTERS, criticVerdict } from './config.js';

function panel(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 0.88 : alpha;
  ctx.fillStyle = '#14141e';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.stroke();
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(4, w * Math.max(0, Math.min(1, frac))), h, 6);
  ctx.fill();
  if (label) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 6, y + h - 4);
  }
}

export function drawHud(ctx, s) {
  // Top bar.
  ctx.fillStyle = 'rgba(15,15,25,0.72)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE ' + s.score, 18, 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('🏃 ' + Math.floor(s.distanceMeters) + ' m / ' + s.day.goalMeters + ' m', 300, 38);
  ctx.fillText('DAY ' + (s.dayIndex + 1) + '/3 • ' + s.day.name, 560, 38);
  ctx.fillStyle = '#ffb3a0';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('🦃 THANKSGIVING IN ' + s.daysToThanksgiving + 'd ' + s.clock, VIEW.width - 18, 38);
  ctx.textAlign = 'left';

  // Lives (hearts) + stamina + gobble meter, bottom-left.
  for (let i = 0; i < 3; i++) {
    ctx.font = '28px sans-serif';
    ctx.fillText(i < s.lives ? '❤' : '🖤', 18 + i * 36, 706);
  }
  bar(ctx, 140, 682, 220, 16, s.stamina / 100, s.stamina < 30 ? '#ff5a3c' : '#7ed957', 'STAMINA');
  bar(ctx, 380, 682, 160, 16, s.feathers / 3, '#ffd94d', 'FEATHERS ' + s.feathers + '/3');
  if (s.gobbleTime > 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🔥 GOBBLE MODE ' + s.gobbleTime.toFixed(1) + 's', 560, 700);
  }

  // Route + combo, bottom-right.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ROUTE: ' + s.route.name, VIEW.width - 18, 676);
  if (s.combo > 1) ctx.fillText('COMBO x' + s.combo + '  •  CORN ' + s.corn, VIEW.width - 18, 700);
  else ctx.fillText('CORN ' + s.corn, VIEW.width - 18, 700);
  ctx.textAlign = 'left';

  // Farmer proximity warning.
  if (s.farmerGap < 150) {
    ctx.fillStyle = s.farmerGap < 70 ? '#ff3b30' : '#ff9f0a';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ BRAM IS RIGHT BEHIND YOU — SPRINT! ⚠', VIEW.width / 2, 100);
    ctx.textAlign = 'left';
  }

  if (s.toast) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.toast, VIEW.width / 2, 150);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, scores, time) {
  ctx.fillStyle = 'rgba(20,16,40,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 240, 60, 800, 600);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_NAME, 640, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(GAME_SUBTITLE, 640, 190);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('You are Giblet, a 14-pound turkey.', 640, 232);
  ctx.fillText('Thanksgiving is 3 days away. Farmer Bram has the oven on.', 640, 260);
  ctx.fillText('Run the farm, dodge the knives, and reach the forest gate!', 640, 288);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('3 DAYS  •  3 ESCAPE ROUTES  •  FARMER AI  •  BISCUIT THE DOG  •  OVENS & KNIVES', 640, 330);
  ctx.fillText('CORN, GOLDEN FEATHERS & HOT SAUCE  •  CRITIC CROW RATES YOUR STYLE', 640, 356);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('▶  CLICK or press ENTER to start  ◀', 640, 404);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText('Move: WASD / Arrows / Mouse  •  Flap: Space  •  Sprint: Shift  •  Pause: P  •  Mute: M', 640, 440);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'italic 16px sans-serif';
  ctx.fillText('"Hilda has escaped Thanksgiving nine times. Listen to the hen."', 640, 474);

  // High-score table.
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('— HALL OF ESCAPES —', 640, 516);
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  if (!scores || scores.length === 0) {
    ctx.fillText('No escapes yet. Be the first turkey to make it.', 640, 544);
  } else {
    scores.forEach((sc, i) => {
      ctx.fillText(
        (i + 1) + '.  ' + sc.score + ' pts  •  ' + sc.distance + ' m  •  ' + sc.result,
        640, 544 + i * 24,
      );
    });
  }
  ctx.fillStyle = '#8a8a9a';
  ctx.font = '14px sans-serif';
  ctx.fillText('A game about one turkey, one farmer, and one very hot oven.', 640, 640);
  ctx.textAlign = 'left';
}

export function drawDayComplete(ctx, s) {
  ctx.fillStyle = 'rgba(20,16,40,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 180, 600, 360);
  ctx.fillStyle = '#7ed957';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAY ' + (s.dayIndex + 1) + ' SURVIVED!', 640, 250);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(s.day.name + ' — ' + s.day.title, 640, 292);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'italic 18px sans-serif';
  ctx.fillText(s.day.tip, 640, 330);
  ctx.fillStyle = '#fff';
  ctx.font = '19px sans-serif';
  ctx.fillText('Score ' + s.score + '   •   Corn ' + s.corn + '   •   Near misses ' + s.nearMisses, 640, 372);
  const v = criticVerdict(s.style);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('★'.repeat(v.stars) + '☆'.repeat(5 - v.stars), 640, 412);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText(v.line, 640, 444);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(s.dayIndex + 1 >= 3 ? 'THE FOREST GATE AWAITS — GO!' : 'Next day starts soon…', 640, 492);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10,10,20,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 440, 260, 400, 200);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 640, 330);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep running. M mutes.', 640, 372);
  ctx.fillText('R restarts the whole escape.', 640, 402);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, s, scores) {
  ctx.fillStyle = s.escaped ? 'rgba(20,60,25,0.62)' : 'rgba(60,15,15,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 240, 70, 800, 580);
  ctx.textAlign = 'center';
  if (s.escaped) {
    ctx.fillStyle = '#7ed957';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('FREE RANGE!', 640, 160);
    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    ctx.fillText('Giblet made it to the forest. Thanksgiving is cancelled', 640, 204);
    ctx.fillText('(for one turkey, at least).', 640, 234);
  } else {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('ON THE MENU!', 640, 160);
    ctx.fillStyle = '#fff';
    ctx.font = '24px sans-serif';
    ctx.fillText('Farmer Bram serves Giblet on Thursday, with gravy.', 640, 204);
    ctx.fillText('The oven was already warm. It always is.', 640, 234);
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('SCORE ' + s.score + '   •   ' + Math.floor(s.distanceMeters) + ' m   •   ' + s.corn + ' corn', 640, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '19px sans-serif';
  ctx.fillText('Days survived: ' + s.daysSurvived + ' / 3    •    Near misses: ' + s.nearMisses, 640, 340);
  const v = criticVerdict(s.style);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('★'.repeat(v.stars) + '☆'.repeat(5 - v.stars), 640, 384);
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.fillText(v.line, 640, 416);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('— HALL OF ESCAPES —', 640, 462);
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  if (!scores || scores.length === 0) {
    ctx.fillText('No escapes recorded yet.', 640, 490);
  } else {
    scores.forEach((sc, i) => {
      ctx.fillText((i + 1) + '.  ' + sc.score + ' pts  •  ' + sc.distance + ' m  •  ' + sc.result, 640, 490 + i * 24);
    });
  }
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('▶  CLICK or press R to run again  ◀', 640, 628);
  ctx.textAlign = 'left';
}

export function drawToastOnly(ctx, text) {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, 150);
  ctx.textAlign = 'left';
}
