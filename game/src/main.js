// GOBBLE RUN — the game loop. States: title → playing → fork choice →
// day-complete → playing … → escaped / caught → title. The turkey runs
// right across the farmyard; the world scrolls left; Farmer Bram closes
// in from behind unless the turkey outruns him, and Biscuit, the oven and
// the carving knives all want a piece of the bird.

import { VIEW, DAYS, ROUTES, TUNING, HIGH_SCORE_KEY, HIGH_SCORE_COUNT, criticVerdict } from './config.js';
import { createInput } from './input.js';
import { createFarmer, createDog, updateFarmer, updateDog, dogHitsTurkey } from './farmer.js';
import { createWorld, updateWorld, routeOf, turkeyInOven, obstacleHit, knifeHit, collectPickups, nearMissCheck } from './world.js';
import { drawSky, drawGround, drawScenery, drawTurkey, drawFarmer, drawDog, drawObstacle, drawPickup, drawKnife, drawFork } from './render.js';
import { drawHud, drawTitle, drawDayComplete, drawPaused, drawEnd } from './hud.js';
import { ensureAudio, toggleMute, playGobble, playCornPickup, playFeatherPickup, playFlap, playKnifeThud, playHurt, playDayComplete, playEscapeFanfare, playCaughtSting } from './audio.js';
import { makeRng } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || null;
const SEED = parseInt(params.get('seed') || '20261127', 10);
const SELFTEST = params.get('selftest') === '1';

const input = createInput(canvas);

function loadHighScores() {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (_e) {
    return [];
  }
}

function saveHighScore(score, distance, result) {
  const list = loadHighScores();
  list.push({ score, distance: Math.floor(distance), result, when: new Date().toISOString().slice(0, 10) });
  list.sort((a, b) => b.score - a.score);
  const top = list.slice(0, HIGH_SCORE_COUNT);
  try {
    localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(top));
  } catch (_e) {
    /* storage unavailable (file://) — scores just don't persist */
  }
  return top;
}

function newRunState() {
  return {
    screen: 'title',
    dayIndex: 0,
    routeId: 'barn',
    score: 0,
    corn: 0,
    feathers: 0,
    nearMisses: 0,
    combo: 1,
    comboTimer: 0,
    lives: TUNING.lives,
    stamina: TUNING.staminaMax,
    gobbleTime: 0,
    sauceTime: 0,
    invulnerableTime: 0,
    turkeyX: 260,
    turkeyY: 440,
    turkeyVy: 0,
    hopTime: 0,
    speed: 0,
    prevMeters: 0,
    distanceMeters: 0,
    totalDistance: 0,
    daysSurvived: 0,
    style: 0,
    escaped: false,
    time: 0,
    scrollPx: 0,
    toast: '',
    toastTime: 0,
    dayCompleteTime: 0,
    forkChoice: 0,
    highScores: loadHighScores(),
  };
}

let s = newRunState();
let world = createWorld(SEED, 0, 'barn');
let farmer = createFarmer();
let dog = createDog();

function currentDay() {
  return DAYS[Math.min(s.dayIndex, DAYS.length - 1)];
}

function thanksgivingClock() {
  // Fictional clock: each day starts at 06:00 and the hours tick with distance.
  const hours = 6 + Math.floor(s.distanceMeters / 150);
  const mins = Math.floor((s.distanceMeters % 150) / 2.5);
  return String(hours).padStart(2, '0') + ':' + String(mins).padStart(2, '0');
}

function showToast(text, seconds) {
  s.toast = text;
  s.toastTime = seconds || 2.2;
}

function startDay(dayIndex) {
  s.dayIndex = dayIndex;
  s.distanceMeters = 0;
  s.turkeyX = 260;
  s.turkeyY = 440;
  s.stamina = TUNING.staminaMax;
  s.gobbleTime = 0;
  s.sauceTime = 0;
  s.invulnerableTime = 0;
  s.combo = 1;
  world = createWorld(SEED, dayIndex, s.routeId);
  farmer = createFarmer();
  dog = createDog();
  dog.cooldown = 6;
  s.screen = 'playing';
  s.prevMeters = 0;
  const day = currentDay();
  showToast(day.name + ' — ' + day.title, 3);
  playGobble();
}

function startGame() {
  ensureAudio();
  s = newRunState();
  s.screen = 'playing';
  s.highScores = loadHighScores();
  startDay(0);
}

function endRun(escaped) {
  s.escaped = escaped;
  s.screen = 'end';
  s.highScores = saveHighScore(s.score, s.totalDistance, escaped ? 'ESCAPED!' : 'Caught');
  if (escaped) playEscapeFanfare();
  else playCaughtSting();
}

function hurtPlayer(reason) {
  if (s.invulnerableTime > 0 || s.gobbleTime > 0) return;
  s.lives -= 1;
  s.combo = 1;
  s.invulnerableTime = TUNING.invulnerableSeconds;
  // Every hit lets Bram close in: a stumble is what gets a turkey caught.
  farmer.gap = Math.max(40, farmer.gap - 160);
  playHurt();
  if (reason === 'farmer') {
    farmer.gap = TUNING.farmerStartGap;
    showToast('BRAM GRABBED YOU! A feather flies — run!', 2.5);
  } else if (reason === 'dog') {
    dog.state = 'resting';
    dog.cooldown = 6;
    dog.x = -200;
    showToast('BISCUIT GOT YOU! Shake him off!', 2.5);
  } else if (reason === 'knife') {
    showToast('THE CARVING KNIFE! That was close — too close.', 2.5);
  } else if (reason === 'oven') {
    showToast('THE OVEN! Your tail feathers are singed!', 2.5);
  }
  if (s.lives <= 0) endRun(false);
}

function addScore(n) {
  // Keep the fractional part: a single frame is worth ~0.1 points of
  // distance, and rounding each frame would score nothing at all.
  s.scoreFloat = (s.scoreFloat || 0) + n * s.combo;
  s.score = Math.floor(s.scoreFloat);
}

function updatePlaying(dt) {
  const day = currentDay();
  const route = ROUTES[s.routeId];
  s.time += dt;

  // --- movement: keyboard, or hold the mouse to steer toward the pointer.
  let targetSpeed = day.baseSpeed;
  if (input.sprint && s.stamina > 0) targetSpeed *= 1.45;
  if (s.sauceTime > 0) targetSpeed *= 1.25;
  if (s.gobbleTime > 0) targetSpeed *= 1.15;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 3);

  const moveSpeed = 420 * dt;
  if (input.up) s.turkeyY -= moveSpeed;
  if (input.down) s.turkeyY += moveSpeed;
  if (input.left) s.turkeyX -= moveSpeed * 0.7;
  if (input.right) s.turkeyX += moveSpeed * 0.7;
  if (input.pointerDown) {
    const dx = input.pointerX - s.turkeyX;
    const dy = input.pointerY - s.turkeyY;
    s.turkeyX += Math.max(-moveSpeed, Math.min(moveSpeed, dx * dt * 6));
    s.turkeyY += Math.max(-moveSpeed, Math.min(moveSpeed, dy * dt * 6));
  }
  // Flap: a quick dash-hop forward that dodges Biscuit and mud.
  if (input.consumePressed('flap')) {
    s.turkeyX = Math.min(560, s.turkeyX + 46);
    s.hopTime = 0.4;
    playFlap();
  }
  if (s.hopTime > 0) s.hopTime -= dt;
  s.turkeyY = Math.max(180, Math.min(660, s.turkeyY));
  s.turkeyX = Math.max(120, Math.min(560, s.turkeyX));

  // --- stamina: sprint drains, corn restores, walking regens.
  if (input.sprint && s.stamina > 0) {
    s.stamina -= TUNING.sprintDrainPerSec * dt;
  } else {
    s.stamina += TUNING.staminaRegenPerSec * dt;
  }
  s.stamina = Math.max(0, Math.min(TUNING.staminaMax, s.stamina));

  // --- world scroll and distance.
  const meters = updateWorld(world, dt, s.speed, day.goalMeters);
  s.distanceMeters = meters;
  s.totalDistance += (meters - (s.prevMeters || 0));
  s.prevMeters = meters;
  s.scrollPx += s.speed * dt;
  addScore(TUNING.meterScore * s.speed * dt / 50);

  // --- oven heat: standing in it drains stamina and slows you.
  const oven = turkeyInOven(world, s.turkeyX, s.turkeyY);
  if (oven && s.gobbleTime <= 0) {
    s.stamina -= TUNING.ovenHeatDrainPerSec * dt;
    s.speed *= 0.94;
    if (s.stamina <= 0) hurtPlayer('oven');
  }
  // --- mud: wading through it slows the turkey right down, and Bram
  // does not slow down at all.
  for (const o of world.obstacles) {
    if (o.kind !== 'mud') continue;
    if (Math.abs(o.x - s.turkeyX) < o.w / 2 + 20 && Math.abs(o.y - s.turkeyY) < o.h / 2 + 18) {
      s.speed *= 0.55;
    }
  }

  // --- obstacles and knives.
  const hit = obstacleHit(world, s.turkeyX, s.turkeyY, 26);
  if (hit) {
    hit.passed = true;
    hurtPlayer('fence');
  }
  if (s.invulnerableTime <= 0) {
    const knife = knifeHit(world, s.turkeyX, s.turkeyY);
    if (knife) {
      knife.done = true;
      playKnifeThud();
      hurtPlayer('knife');
    }
  }
  if (nearMissCheck(world, s.turkeyX, s.turkeyY)) {
    s.nearMisses += 1;
    s.combo = Math.min(5, s.combo + 1);
    s.comboTimer = 6;
    addScore(TUNING.nearMissScore);
    showToast('NEAR MISS! +' + TUNING.nearMissScore + '  (combo x' + s.combo + ')', 1.4);
  }

  // --- pickups.
  const got = collectPickups(world, s.turkeyX, s.turkeyY);
  for (const kind of got) {
    if (kind === 'corn') {
      s.corn += 1;
      s.stamina = Math.min(TUNING.staminaMax, s.stamina + TUNING.cornStamina);
      addScore(TUNING.cornScore);
      s.comboTimer = 6;
      playCornPickup();
    } else if (kind === 'feather') {
      s.feathers += 1;
      addScore(TUNING.featherScore);
      playFeatherPickup();
      showToast('GOLDEN FEATHER ' + s.feathers + '/' + TUNING.feathersForGobble, 1.6);
      if (s.feathers >= TUNING.feathersForGobble) {
        s.feathers = 0;
        s.gobbleTime = TUNING.gobbleModeSeconds;
        showToast('🔥 GOBBLE MODE! Nothing can stop you!', 2.5);
        playGobble();
      }
    } else if (kind === 'sauce') {
      s.sauceTime = 5;
      addScore(15);
      showToast('HOT SAUCE! Extra speed for 5 seconds!', 1.8);
    }
  }

  // --- timers.
  if (s.comboTimer > 0) {
    s.comboTimer -= dt;
    if (s.comboTimer <= 0) s.combo = 1;
  }
  if (s.gobbleTime > 0) s.gobbleTime -= dt;
  if (s.sauceTime > 0) s.sauceTime -= dt;
  if (s.invulnerableTime > 0) s.invulnerableTime -= dt;
  if (s.toastTime > 0) {
    s.toastTime -= dt;
    if (s.toastTime <= 0) s.toast = '';
  }

  // --- the chasers.
  const events = updateFarmer(farmer, dt, s.speed, s.turkeyY, s.dayIndex * 0.4);
  for (const ev of events) {
    if (ev.type === 'caught-by-farmer') hurtPlayer('farmer');
    if (ev.type === 'farmer-tired') showToast("BRAM IS WINDED! Now's your chance!", 2);
  }
  const dogEvents = updateDog(dog, dt, s.turkeyX, s.turkeyY, s.dayIndex);
  for (const ev of dogEvents) {
    if (ev.type === 'dog-telegraph') showToast('BISCUIT IS COMING — DODGE!', 1.4);
  }
  if (dogHitsTurkey(dog, s.turkeyX, s.turkeyY)) hurtPlayer('dog');

  // --- style score for Critic Crow (corn, near misses, days survived).
  s.style = Math.min(100, s.corn * 1.2 + s.nearMisses * 6 + s.daysSurvived * 12 + (s.lives * 4));

  // --- fork choice.
  if (world.forkOffered === 'pending' && world.forks.length > 0) {
    s.screen = 'fork';
    s.forkChoice = 0;
    return;
  }

  // --- day complete?
  if (s.distanceMeters >= day.goalMeters) {
    s.daysSurvived = s.dayIndex + 1;
    s.style = Math.min(100, s.style + 10);
    if (s.dayIndex + 1 >= DAYS.length) {
      endRun(true);
    } else {
      s.screen = 'day-complete';
      s.dayCompleteTime = 3.2;
      playDayComplete();
    }
  }
}

function chooseRoute(index) {
  const ids = ['barn', 'cornfield', 'river'];
  s.routeId = ids[index] || 'barn';
  const fork = world.forks[0];
  if (fork) fork.chosen = s.routeId;
  world.forkOffered = 'done';
  world.nextForkAt = dayGoalForFork();
  showToast('ROUTE: ' + ROUTES[s.routeId].name + ' — ' + ROUTES[s.routeId].blurb, 2.6);
  playGobble();
  s.screen = 'playing';
}

function dayGoalForFork() {
  const goal = currentDay().goalMeters;
  for (const f of TUNING.forkAtFractions) {
    if (s.distanceMeters < goal * f) return goal * f;
  }
  return Infinity;
}

function updateFork(dt) {
  s.time += dt;
  if (input.consumePressed('route1')) chooseRoute(0);
  else if (input.consumePressed('route2')) chooseRoute(1);
  else if (input.consumePressed('route3')) chooseRoute(2);
  else if (input.consumePressed('confirm')) chooseRoute(s.forkChoice);
  if (input.consumePressed('flap')) {
    // Space cycles the highlighted route on the fork screen.
    s.forkChoice = (s.forkChoice + 1) % 3;
  }
  if (input.up && !s._forkUpHeld) {
    s.forkChoice = (s.forkChoice + 2) % 3;
    s._forkUpHeld = true;
  }
  if (!input.up) s._forkUpHeld = false;
  if (input.down && !s._forkDownHeld) {
    s.forkChoice = (s.forkChoice + 1) % 3;
    s._forkDownHeld = true;
  }
  if (!input.down) s._forkDownHeld = false;
  const click = input.consumeClick();
  if (click) {
    // Clicking a fork line picks it (lines at y 308/352/396 in the panel).
    const lines = [308, 352, 396];
    for (let i = 0; i < 3; i++) {
      if (Math.abs(click.y - lines[i]) < 24 && click.x > 450 && click.x < 830) chooseRoute(i);
    }
  }
}

function drawWorldScene() {
  const day = currentDay();
  drawSky(ctx, day, s.time);
  drawGround(ctx, ROUTES[s.routeId], s.scrollPx);
  drawScenery(ctx, world.scenery);
  for (const o of world.obstacles) drawObstacle(ctx, o, s.time);
  for (const p of world.pickups) drawPickup(ctx, p, s.time);
  for (const k of world.knives) drawKnife(ctx, k);
  drawDog(ctx, dog);
  drawFarmer(ctx, farmer, s.turkeyX);
  drawTurkey(ctx, s.turkeyX, s.turkeyY, s.time, {
    gobbleMode: s.gobbleTime > 0,
    invulnerable: s.invulnerableTime > 0,
    hop: s.hopTime > 0 ? -Math.sin((s.hopTime / 0.4) * Math.PI) * 34 : 0,
  });
  for (const f of world.forks) drawFork(ctx, f, s.time);
}

function drawFrame() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (s.screen === 'title') {
    drawWorldScene();
    drawTitle(ctx, s.highScores, s.time);
    return;
  }
  drawWorldScene();
  if (s.screen === 'playing' || s.screen === 'fork') {
    drawHud(ctx, {
      score: s.score,
      distanceMeters: s.distanceMeters,
      day: currentDay(),
      dayIndex: s.dayIndex,
      daysToThanksgiving: 3 - s.dayIndex,
      clock: thanksgivingClock(),
      lives: s.lives,
      stamina: s.stamina,
      feathers: s.feathers,
      gobbleTime: Math.max(0, s.gobbleTime),
      route: ROUTES[s.routeId],
      combo: s.combo,
      corn: s.corn,
      farmerGap: farmer.gap,
      toast: s.toast,
    });
  }
  if (s.screen === 'fork') {
    // Dim the HUD a touch and let the fork panel (drawn in the world) lead.
  }
  if (s.screen === 'day-complete') drawDayComplete(ctx, s);
  if (s.screen === 'paused') drawPaused(ctx);
  if (s.screen === 'end') drawEnd(ctx, s, s.highScores);
}

function update(dt) {
  if (input.consumePressed('mute')) {
    const m = toggleMute();
    showToast(m ? 'Sound off' : 'Sound on', 1.2);
  }
  if (input.consumePressed('restart') && s.screen !== 'title') {
    startGame();
    return;
  }
  if (s.screen === 'title') {
    s.time += dt;
    if (input.consumePressed('confirm')) startGame();
    const click = input.consumeClick();
    if (click && click.y > 380 && click.y < 430 && click.x > 380 && click.x < 900) startGame();
    return;
  }
  if (s.screen === 'end') {
    s.time += dt;
    if (input.consumePressed('restart') || input.consumePressed('confirm')) startGame();
    const click = input.consumeClick();
    if (click) startGame();
    return;
  }
  if (s.screen === 'paused') {
    if (input.consumePressed('pause')) s.screen = 'playing';
    return;
  }
  if (s.screen === 'day-complete') {
    s.dayCompleteTime -= dt;
    if (s.dayCompleteTime <= 0) startDay(s.dayIndex + 1);
    return;
  }
  if (s.screen === 'fork') {
    updateFork(dt);
    return;
  }
  if (input.consumePressed('pause')) {
    s.screen = 'paused';
    return;
  }
  updatePlaying(dt);
}

// ---------- deterministic screenshot scenes ----------
// ?shot=start  title screen over a live farmyard
// ?shot=play   mid-run on Day 2: HUD, farmer closing in, corn, knives
// ?shot=caught the caught end screen
// ?shot=escaped the escaped end screen
function applyShot() {
  if (!SHOT) return;
  if (SHOT === 'start') {
    s.screen = 'title';
    s.highScores = [
      { score: 4820, distance: 2310, result: 'ESCAPED!' },
      { score: 3910, distance: 1980, result: 'ESCAPED!' },
      { score: 2740, distance: 1420, result: 'Caught' },
    ];
    world = createWorld(SEED, 0, 'barn');
    updateWorld(world, 0.5, 300, 900);
    return;
  }
  if (SHOT === 'play') {
    s = newRunState();
    s.screen = 'playing';
    s.dayIndex = 1;
    s.routeId = 'cornfield';
    s.score = 1874;
    s.corn = 23;
    s.feathers = 2;
    s.nearMisses = 4;
    s.combo = 3;
    s.lives = 2;
    s.stamina = 62;
    s.turkeyX = 300;
    s.turkeyY = 440;
    world = createWorld(SEED, 1, 'cornfield');
    farmer = createFarmer();
    farmer.gap = 170;
    farmer.state = 'suspicious';
    farmer.y = 440;
    dog = createDog();
    dog.state = 'dashing';
    dog.x = 760;
    dog.y = 580;
    // A few fixed props so the still frame reads as a busy farmyard.
    world.scenery.push(
      { kind: 'corn-row', x: 920, y: 258, s: 1.2 },
      { kind: 'pumpkin', x: 1150, y: 662, s: 1.1 },
      { kind: 'hay', x: 1060, y: 258, s: 1.0 },
      { kind: 'tree', x: 1220, y: 660, s: 1.1 },
    );
    // Simulate a busy mid-run scene deterministically.
    for (let i = 0; i < 40; i++) updateWorld(world, 0.05, 340, 1200);
    s.distanceMeters = 640;
    s.totalDistance = 640;
    s.prevMeters = 640;
    s.time = 42;
    // Keep the fork from popping up in the still frame.
    world.nextForkAt = Infinity;
    world.forkOffered = 'done';
    showToast('BISCUIT IS COMING — DODGE!', 3);
    return;
  }
  if (SHOT === 'caught' || SHOT === 'escaped') {
    s = newRunState();
    s.escaped = SHOT === 'escaped';
    s.screen = 'end';
    s.score = SHOT === 'escaped' ? 5230 : 2140;
    s.distanceMeters = SHOT === 'escaped' ? 3600 : 1180;
    s.totalDistance = s.distanceMeters;
    s.corn = SHOT === 'escaped' ? 41 : 17;
    s.nearMisses = SHOT === 'escaped' ? 9 : 3;
    s.daysSurvived = SHOT === 'escaped' ? 3 : 1;
    s.lives = SHOT === 'escaped' ? 2 : 0;
    s.style = SHOT === 'escaped' ? 88 : 34;
    s.highScores = [
      { score: 5230, distance: 3600, result: 'ESCAPED!' },
      { score: 3910, distance: 1980, result: 'ESCAPED!' },
      { score: 2740, distance: 1420, result: 'Caught' },
    ];
    world = createWorld(SEED, SHOT === 'escaped' ? 2 : 0, 'river');
    updateWorld(world, 0.5, 300, 1500);
    return;
  }
}

// ---------- self-test: drive the game with scripted inputs ----------
// ?selftest=1 runs a scripted sequence and writes the results into the
// page (window.__SELFTEST__) so a headless run can read them back.
function runSelfTest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  try {
    // 1. Title -> start.
    check('starts on title', s.screen === 'title');
    startGame();
    check('startGame enters playing', s.screen === 'playing');
    check('day 1 goal is 900m', currentDay().goalMeters === 900);
    // 2. Run forward for a few simulated seconds: distance grows.
    for (let i = 0; i < 300; i++) updatePlaying(1 / 60);
    check('distance grows while running', s.distanceMeters > 25);
    check('score grows while running', s.score > 0);
    check('farmer gap is finite', Number.isFinite(farmer.gap) && farmer.gap > -50);
    // 3. Sprint drains stamina.
    const staminaBefore = s.stamina;
    input.sprint = true;
    for (let i = 0; i < 60; i++) updatePlaying(1 / 60);
    input.sprint = false;
    check('sprint drains stamina', s.stamina < staminaBefore);
    // 4. Corn pickup restores stamina and scores.
    world.pickups.push({ kind: 'corn', x: s.turkeyX, y: s.turkeyY, taken: false });
    const cornBefore = s.corn;
    updatePlaying(1 / 60);
    check('corn is collected', s.corn === cornBefore + 1);
    // 5. Getting hit costs a life, then invulnerability protects.
    const livesBefore = s.lives;
    s.invulnerableTime = 0;
    hurtPlayer('fence');
    check('hit costs one life', s.lives === livesBefore - 1);
    check('hit grants invulnerability', s.invulnerableTime > 0);
    // 6. Fork appears and a route can be chosen.
    world.distancePx = 400 * 50;
    world.distanceMeters = 400;
    world.nextForkAt = 300;
    world.forkOffered = null;
    updateWorld(world, 0.01, 300, 900);
    check('fork offered at 1/3 of the day', world.forkOffered === 'pending');
    s.screen = 'fork';
    chooseRoute(2);
    check('river route chosen', s.routeId === 'river' && s.screen === 'playing');
    // 7. Day completion leads to day 2.
    s.distanceMeters = 899;
    world.distancePx = 899 * 50;
    s.prevMeters = 899;
    world.nextForkAt = Infinity;
    world.forkOffered = 'done';
    updatePlaying(0.5);
    check('finishing a day shows day-complete', s.screen === 'day-complete');
    // 8. Caught end screen works and restarts.
    s.lives = 1;
    s.invulnerableTime = 0;
    hurtPlayer('farmer');
    check('last life lost ends the run caught', s.screen === 'end' && s.escaped === false);
    startGame();
    check('restart starts a fresh run', s.screen === 'playing' && s.lives === 3 && s.score === 0);
    // 9. Escaping works: finish day 3.
    s.dayIndex = 2;
    s.distanceMeters = 1499;
    world.distancePx = 1499 * 50;
    s.prevMeters = 1499;
    world.nextForkAt = Infinity;
    world.forkOffered = 'done';
    updatePlaying(0.5);
    check('finishing day 3 escapes', s.screen === 'end' && s.escaped === true);
    // 10. High scores recorded.
    check('high score saved', loadHighScores().length >= 1);
    window.__SELFTEST__ = { passed: results.filter((r) => r.ok).length, total: results.length, results };
  } catch (err) {
    window.__SELFTEST__ = { passed: 0, total: results.length, error: String(err), results };
  }
  document.title = 'SELFTEST ' + window.__SELFTEST__.passed + '/' + window.__SELFTEST__.total;
  const pre = document.createElement('pre');
  pre.id = 'selftest-results';
  pre.textContent = JSON.stringify(window.__SELFTEST__, null, 1);
  document.body.appendChild(pre);
}

// Read-only debug handle for live play-testing (used by the headless
// CDP driver; it only reports the run state, it changes nothing).
window.__GOBBLE__ = {
  get state() {
    return {
      screen: s.screen,
      day: s.dayIndex + 1,
      score: s.score,
      distanceMeters: Math.floor(s.distanceMeters),
      lives: s.lives,
      stamina: Math.round(s.stamina),
      corn: s.corn,
      route: s.routeId,
      farmerGap: Math.round(farmer.gap),
      farmerState: farmer.state,
      dogState: dog.state,
      escaped: s.escaped,
    };
  },
};

applyShot();
if (SELFTEST) {
  runSelfTest();
  drawFrame();
} else if (SHOT) {
  // Screenshot mode: one deterministic frame, no simulation advance.
  drawFrame();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    drawFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
