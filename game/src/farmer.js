// Farmer Bram and his dog Biscuit — the chasers. Bram has four states:
// PATROL (strolling, half speed), SUSPICIOUS (you are in sight, he
// hurries), CHASE (he is close and sprinting) and TIRED (he sprinted too
// long and has to catch his breath — your window to pull away). Biscuit
// dashes in straight bursts along your lane, then needs a rest.

import { TUNING } from './config.js';
import { playDogBark } from './audio.js';

export const FARMER_STATES = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  TIRED: 'tired',
};

export function createFarmer() {
  return {
    state: FARMER_STATES.PATROL,
    gap: TUNING.farmerStartGap,
    y: 440,
    sprintTime: 0,
    tiredTime: 0,
    anim: 0,
    caught: false,
  };
}

export function createDog() {
  return {
    active: false,
    x: -200,
    y: 440,
    cooldown: 5,
    dashTime: 0,
    state: 'resting',
    anim: 0,
  };
}

// gap = pixels between Bram and the turkey. The turkey's speed moves it;
// Bram's state moves it back. Returns events for the main loop.
export function updateFarmer(farmer, dt, turkeySpeed, turkeyY, difficulty) {
  const events = [];
  farmer.anim += dt;
  const patrolSpeed = TUNING.farmerPatrolSpeed + difficulty * 50;
  const speedGap = (turkeySpeed - patrolSpeed) * dt;
  farmer.gap += speedGap * 0.55;

  const chaseRange = TUNING.farmerSuspicionRange;
  const prevState = farmer.state;

  if (farmer.state === FARMER_STATES.TIRED) {
    farmer.tiredTime -= dt;
    farmer.gap += 26 * dt;
    if (farmer.tiredTime <= 0) {
      farmer.state = FARMER_STATES.PATROL;
      farmer.sprintTime = 0;
    }
  } else if (farmer.gap < 130) {
    farmer.state = FARMER_STATES.CHASE;
    farmer.sprintTime += dt;
    farmer.gap -= (TUNING.farmerChaseSpeed - turkeySpeed) * dt * 0.75;
    if (farmer.sprintTime > 3.2 + difficulty) {
      farmer.state = FARMER_STATES.TIRED;
      farmer.tiredTime = 2.6;
      events.push({ type: 'farmer-tired' });
    }
  } else if (farmer.gap < chaseRange) {
    farmer.state = FARMER_STATES.SUSPICIOUS;
    farmer.sprintTime = Math.max(0, farmer.sprintTime - dt);
    farmer.gap -= 34 * dt;
  } else {
    farmer.state = FARMER_STATES.PATROL;
    farmer.sprintTime = Math.max(0, farmer.sprintTime - dt);
    farmer.gap = Math.min(farmer.gap, 520);
  }

  if (farmer.state !== prevState && farmer.state === FARMER_STATES.CHASE) {
    events.push({ type: 'farmer-chase' });
  }

  // Bram drifts toward the turkey's lane so the chase reads on screen.
  const targetY = turkeyY;
  farmer.y += (targetY - farmer.y) * Math.min(1, dt * 1.4);

  if (farmer.gap <= TUNING.farmerCatchGap) {
    farmer.caught = true;
    events.push({ type: 'caught-by-farmer' });
  }
  return events;
}

export function updateDog(dog, dt, turkeyX, turkeyY, dayIndex) {
  const events = [];
  dog.anim += dt;
  if (dog.state === 'resting') {
    dog.cooldown -= dt;
    if (dog.cooldown <= 0) {
      dog.state = 'telegraph';
      dog.dashTime = 0.7;
      dog.y = turkeyY;
      dog.x = -160;
      events.push({ type: 'dog-telegraph' });
      playDogBark();
    }
    return events;
  }
  if (dog.state === 'telegraph') {
    dog.dashTime -= dt;
    dog.y += (turkeyY - dog.y) * Math.min(1, dt * 6);
    if (dog.dashTime <= 0) {
      dog.state = 'dashing';
      events.push({ type: 'dog-dash' });
    }
    return events;
  }
  // dashing: Biscuit rockets across the yard along the telegraphed lane.
  const dashSpeed = 980 + dayIndex * 90;
  dog.x += dashSpeed * dt;
  if (dog.x > turkeyX + 900) {
    dog.state = 'resting';
    dog.cooldown = Math.max(4.5, TUNING.dogDashCooldownSec - dayIndex * 0.8);
    dog.x = -200;
    events.push({ type: 'dog-done' });
  }
  return events;
}

export function dogHitsTurkey(dog, turkeyX, turkeyY) {
  if (dog.state !== 'dashing') return false;
  const dx = Math.abs(dog.x - turkeyX);
  const dy = Math.abs(dog.y - turkeyY);
  return dx < 46 && dy < 42;
}
