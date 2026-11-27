// The world: the scrolling farmyard. It spawns fences, hay bales, mud,
// oven heat zones, corn, golden feathers and hot sauce, plus the falling
// carving knives (telegraphed with a shadow first) and the route forks.
// Everything scrolls left at the turkey's speed; the world only knows
// distances and lanes, never pixels of the screen edge.

import { LANES, ROUTES, TUNING } from './config.js';
import { makeRng, rangeRandom, chance, pickFrom } from './random.js';

export function createWorld(seed, dayIndex, routeId) {
  return {
    rng: makeRng(seed + dayIndex * 7919),
    dayIndex,
    routeId,
    distancePx: 0,
    distanceMeters: 0,
    obstacles: [],
    pickups: [],
    knives: [],
    forks: [],
    forkOffered: null,
    nextSpawnX: 900,
    nextForkAt: null,
    spawnCount: 0,
    ovenZones: [],
    scenery: [],
  };
}

export function routeOf(world) {
  return ROUTES[world.routeId] || ROUTES.barn;
}

function spawnScenery(world, x) {
  const rng = world.rng;
  const kind = pickFrom(rng, ['tree', 'fence-post', 'hay', 'pumpkin', 'corn-row', 'flower']);
  world.scenery.push({ kind, x, y: pickFrom(rng, [258, 660, 688]), s: rangeRandom(rng, 0.7, 1.3) });
}

export function spawnObstacle(world, x) {
  const rng = world.rng;
  const route = routeOf(world);
  const roll = rng();
  const lane = pickFrom(rng, LANES);
  if (roll < route.fenceChance) {
    world.obstacles.push({ kind: 'fence', x, y: lane, w: 46, h: 70, passed: false });
  } else if (roll < route.fenceChance + 0.22) {
    world.obstacles.push({ kind: 'hay', x, y: lane, w: 64, h: 58, passed: false });
  } else if (roll < route.fenceChance + 0.36) {
    world.obstacles.push({ kind: 'mud', x, y: lane, w: 90, h: 60, passed: false });
  } else {
    // The oven: a heat zone on the ground. Standing in it drains stamina
    // and slows the turkey — the dinner that cooks itself.
    world.obstacles.push({ kind: 'oven', x, y: lane, w: 110, h: 84, passed: false, heat: true });
  }
}

export function spawnPickup(world, x) {
  const rng = world.rng;
  const route = routeOf(world);
  const lane = pickFrom(rng, LANES);
  const roll = rng();
  if (roll < 0.08) {
    world.pickups.push({ kind: 'feather', x, y: lane, taken: false });
  } else if (roll < 0.2) {
    world.pickups.push({ kind: 'sauce', x, y: lane, taken: false });
  } else {
    // Corn comes in little trails so a good line pays off.
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      world.pickups.push({ kind: 'corn', x: x + i * 44, y: lane, taken: false });
    }
  }
}

export function spawnKnife(world, x) {
  const lane = pickFrom(world.rng, LANES);
  world.knives.push({
    x,
    y: lane,
    telegraph: TUNING.knifeTelegraphSec,
    falling: false,
    fallY: -80,
    done: false,
    stuck: false,
  });
}

export function updateWorld(world, dt, speedPx, dayGoalMeters) {
  const route = routeOf(world);
  const dx = speedPx * route.speed * dt;
  world.distancePx += dx;
  world.distanceMeters = world.distancePx / 50;

  const move = (list) => {
    for (const o of list) o.x -= dx;
  };
  move(world.obstacles);
  move(world.pickups);
  move(world.knives);
  move(world.scenery);
  move(world.forks);

  world.obstacles = world.obstacles.filter((o) => o.x > -160 && !o.passed);
  world.pickups = world.pickups.filter((p) => p.x > -80 && !p.taken);
  world.knives = world.knives.filter((k) => !k.done);
  world.scenery = world.scenery.filter((s) => s.x > -120);

  // Forks appear at fixed fractions of the day's goal.
  if (world.nextForkAt === null) {
    world.nextForkAt = dayGoalMeters * TUNING.forkAtFractions[0];
  }
  if (world.nextForkAt !== null && world.nextForkAt !== Infinity &&
      world.distanceMeters >= world.nextForkAt && world.forkOffered !== 'pending') {
    world.forks.push({ x: 640, y: 0, chosen: null });
    world.forkOffered = 'pending';
  }

  // Spawn ahead of the screen.
  while (world.nextSpawnX < 1500) {
    const x = world.nextSpawnX;
    const rng = world.rng;
    const roll = rng();
    if (roll < 0.52) spawnObstacle(world, x);
    else if (roll < 0.86) spawnPickup(world, x);
    else if (chance(rng, route.knifeChance)) spawnKnife(world, x);
    if (chance(rng, 0.5)) spawnScenery(world, x + rangeRandom(rng, 0, 200));
    world.nextSpawnX += rangeRandom(rng, 300, 520) - world.dayIndex * 12;
    world.spawnCount++;
  }
  world.nextSpawnX -= dx;

  // Knives: telegraph shadow, then fall, then stick in the ground.
  for (const k of world.knives) {
    if (!k.falling) {
      k.telegraph -= dt;
      if (k.telegraph <= 0) {
        k.falling = true;
        k.fallY = -80;
      }
    } else if (!k.stuck) {
      k.fallY += 1500 * dt;
      if (k.fallY >= k.y) {
        k.fallY = k.y;
        k.stuck = true;
        k.stuckTime = 1.6;
      }
    } else {
      k.stuckTime -= dt;
      if (k.stuckTime <= 0) k.done = true;
    }
  }

  return world.distanceMeters;
}

export function turkeyInOven(world, turkeyX, turkeyY) {
  for (const o of world.obstacles) {
    if (o.kind !== 'oven') continue;
    if (Math.abs(o.x - turkeyX) < o.w / 2 + 20 && Math.abs(o.y - turkeyY) < o.h / 2 + 18) return o;
  }
  return null;
}

export function obstacleHit(world, turkeyX, turkeyY, radius) {
  for (const o of world.obstacles) {
    if (o.kind === 'mud' || o.kind === 'oven') continue;
    if (Math.abs(o.x - turkeyX) < o.w / 2 + radius && Math.abs(o.y - turkeyY) < o.h / 2 + radius * 0.6) {
      return o;
    }
  }
  return null;
}

export function knifeHit(world, turkeyX, turkeyY) {
  for (const k of world.knives) {
    if (!k.stuck) continue;
    if (Math.abs(k.x - turkeyX) < 26 && Math.abs(k.y - turkeyY) < 46) return k;
  }
  return null;
}

export function collectPickups(world, turkeyX, turkeyY) {
  const got = [];
  for (const p of world.pickups) {
    if (p.taken) continue;
    if (Math.abs(p.x - turkeyX) < 42 && Math.abs(p.y - turkeyY) < 44) {
      p.taken = true;
      got.push(p.kind);
    }
  }
  return got;
}

export function nearMissCheck(world, turkeyX, turkeyY) {
  // A knife that lands right beside the turkey counts as a near miss.
  for (const k of world.knives) {
    if (!k.stuck || k.counted) continue;
    const dx = Math.abs(k.x - turkeyX);
    const dy = Math.abs(k.y - turkeyY);
    if (dx < 90 && dy < 90) {
      k.counted = true;
      return true;
    }
  }
  return false;
}
